// Spike S7: Reviewer eval on a Langfuse dataset (PRD FE-9, FE-10). Throwaway.
// Upserts spike/s7/cases.json into the dataset, runs a mini find/verify pipeline per case
// with one `opencode serve`, and scores precision, recall and cost as a Langfuse experiment run.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseClient } from "@langfuse/client";
import { OpenCode } from "@opencode/client";

const DATASET = "pr-agents-reviewer-planted";
const MODEL = "ocp/claude-sonnet-5-5";
const LENSES = ["logic errors, off-by-one and wrong arithmetic", "wrong operators, assignments and control flow"];
const LINE_TOLERANCE = 3;
const RUN = process.env.RUN_NAME ?? `local-${Date.now()}`;

const otel = new NodeTracerProvider({ spanProcessors: [new LangfuseSpanProcessor()] });
otel.register();
const langfuse = new LangfuseClient();
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const fill = (tpl, vars) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k]);
const finderTpl = readFileSync("spike/s7/prompts/finder.md", "utf8");
const verifierTpl = readFileSync("spike/s7/prompts/verifier.md", "utf8");

// 1. Upsert the cases (cases.json is the source of truth).
const cases = JSON.parse(readFileSync("spike/s7/cases.json", "utf8"));
try { await langfuse.api.datasets.create({ name: DATASET, description: "Planted-bug PRs in pr-agents-sandbox" }); } catch {}
for (const c of cases) await langfuse.dataset.createItem({ datasetName: DATASET, id: c.id, input: c.input, expectedOutput: c.expectedOutput, metadata: { kind: "planted" } });

// 2. One OpenCode server for the whole run.
const password = crypto.randomUUID();
const srv = spawn("opencode", ["serve", "--hostname", "127.0.0.1", "--port", "4096"], { env: { ...process.env, OPENCODE_PASSWORD: password }, stdio: "ignore" });
for (let i = 0; i < 60; i++) { try { await fetch("http://127.0.0.1:4096/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const oc = OpenCode.make({ baseUrl: "http://127.0.0.1:4096", headers: { authorization: "Basic " + Buffer.from(`opencode:${password}`).toString("base64") } });

function lastJson(text) {
  const m = text.replace(/```(json)?/g, "").match(/\{[\s\S]*\}/);
  try { return m ? JSON.parse(m[0]) : null; } catch { return null; }
}
async function ask(dir, prompt) {
  const s = await oc.session.create({ location: { directory: dir } });
  await oc.session.prompt({ sessionID: s.id, text: prompt });
  await oc.session.wait({ sessionID: s.id });
  const msgs = (await oc.message.list({ sessionID: s.id })).data ?? [];
  // message.list is newest first; take the newest assistant message that has text.
  const textOf = (m) => (m.content ?? []).filter((p) => p.type === "text").map((p) => p.text).join("");
  const text = msgs.filter((m) => m.type === "assistant").map(textOf).find((t) => t.trim()) ?? "";
  const info = await oc.session.get({ sessionID: s.id });
  return { json: lastJson(text), text: text.slice(0, 400), cost: info?.cost ?? 0 };
}

// 3. Task: run the mini Reviewer on one case.
const task = async (item) => {
  const { base, head } = item.input;
  const dir = mkdtempSync(join(tmpdir(), "case-"));
  git("worktree", "add", "--detach", dir, head);
  const diff = join(dir, "pr.diff");
  writeFileSync(diff, git("diff", `${base}...${head}`));
  const finders = await Promise.all(LENSES.map((lens) => ask(dir, fill(finderTpl, { lens, diff: "pr.diff" }))));
  const candidates = finders.flatMap((f) => f.json?.findings ?? []);
  const verified = candidates.length ? await ask(dir, fill(verifierTpl, { diff: "pr.diff", candidates: JSON.stringify(candidates) })) : { json: { findings: [] }, cost: 0 };
  git("worktree", "remove", "--force", dir);
  const cost = finders.reduce((s, f) => s + f.cost, 0) + verified.cost;
  return { findings: verified.json?.findings ?? [], candidates: candidates.length, cost, finderText: finders.map((f) => f.text) };
};

// 4. Evaluators: a finding matches an expected bug in the same file within LINE_TOLERANCE lines.
const near = (f, b) => f.file === b.file && Math.abs(Number(f.line) - b.line) <= LINE_TOLERANCE;
const scores = async ({ output, expectedOutput }) => {
  const bugs = expectedOutput?.bugs ?? [], found = output?.findings ?? [];
  const tp = found.filter((f) => bugs.some((b) => near(f, b))).length;
  const hit = bugs.filter((b) => found.some((f) => near(f, b))).length;
  return [
    { name: "precision", value: found.length ? tp / found.length : 1, comment: `${tp}/${found.length} findings match a known bug` },
    { name: "recall", value: bugs.length ? hit / bugs.length : 1, comment: `${hit}/${bugs.length} known bugs found` },
    { name: "false_positives", value: found.length - tp },
    { name: "cost_usd", value: output?.cost ?? 0 },
  ];
};
const avg = (name) => async ({ itemResults }) => {
  const v = itemResults.flatMap((r) => r.evaluations).filter((e) => e.name === name).map((e) => Number(e.value));
  return { name: `avg_${name}`, value: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
};
const totalCost = async ({ itemResults }) => ({ name: "total_cost_usd", value: itemResults.flatMap((r) => r.evaluations).filter((e) => e.name === "cost_usd").reduce((a, e) => a + Number(e.value), 0) });

try {
  const dataset = await langfuse.dataset.get(DATASET);
  const result = await dataset.runExperiment({
    name: "Reviewer planted bugs",
    runName: RUN,
    description: "Mini find/verify pipeline, spike S7",
    task,
    evaluators: ["precision", "recall", "false_positives", "cost_usd"].map((n) => async (args) => (await scores(args)).find((e) => e.name === n)),
    runEvaluators: [avg("precision"), avg("recall"), totalCost],
    maxConcurrency: 3,
    metadata: { model: MODEL, lenses: LENSES.length, commit: process.env.GITHUB_SHA ?? "local" },
  });
  console.log(await result.format({ includeItemResults: true }));
} finally {
  srv.kill();
  await otel.shutdown();
}
