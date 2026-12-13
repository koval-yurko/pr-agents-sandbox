// Spike S4: can a code orchestrator drive parallel OpenCode sessions? Throwaway.
// Mode "run":   3 parallel `opencode run --format json` finders, then 1 verifier.
// Mode "serve": `opencode serve` + @opencode/client, 3 parallel sessions, then 1 verifier.
// Writes out/s4-<mode>.json with timings, event shapes and any token/cost fields found.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const MODE = process.argv[2] ?? "run";
const MODEL = "ocp/claude-sonnet-5-5";
const LENSES = {
  logic: "logic errors and wrong arithmetic",
  validation: "input validation and error messages that disagree with the code",
  api: "changes to exported function behavior that break callers",
};
const finderPrompt = (lens) =>
  `You are a code review finder. Lens: ${LENSES[lens]}. Read spike/s4/sample.diff and src/cart.js. ` +
  `Report only bugs in your lens. Answer ONLY with JSON: {"findings":[{"file":"","line":0,"claim":""}]}.`;
const verifierPrompt = (cands) =>
  `You are a verifier with a fresh context. Try to DISPROVE each candidate bug against spike/s4/sample.diff and src/cart.js. ` +
  `Candidates: ${JSON.stringify(cands)}. Answer ONLY with JSON: {"verdicts":[{"claim":"","confirmed":true,"reason":""}]}.`;

const out = { mode: MODE, model: MODEL, steps: [] };
mkdirSync("out", { recursive: true });
const save = () => writeFileSync(`out/s4-${MODE}.json`, JSON.stringify(out, null, 2));

// Walk any JSON and collect paths whose key looks like usage data.
function usagePaths(obj, path = "", acc = {}) {
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      const p = path ? `${path}.${k}` : k;
      if (/token|cost|usage/i.test(k) && (typeof v !== "object" || v === null)) acc[p] = v;
      else if (/token|cost|usage/i.test(k)) acc[p] = JSON.stringify(v).slice(0, 300);
      usagePaths(v, p, acc);
    }
  }
  return acc;
}
const jsonIn = (text) => { const m = text.match(/\{[\s\S]*\}/); try { return m ? JSON.parse(m[0]) : null; } catch { return null; } };

function runOnce(name, prompt) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const p = spawn("opencode", ["run", "--standalone", "--format", "json", "--model", MODEL, prompt], { env: process.env });
    let buf = "", err = "";
    p.stdout.on("data", (d) => (buf += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => {
      const events = buf.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return { unparsed: l.slice(0, 200) }; } });
      const types = {};
      let text = "", usage = {};
      for (const e of events) {
        types[e.type ?? "?"] = (types[e.type ?? "?"] ?? 0) + 1;
        Object.assign(usage, usagePaths(e));
        const t = JSON.stringify(e).match(/"text":"((?:[^"\\]|\\.)*)"/g);
        if (t) text = t.map((s) => JSON.parse(s.slice(7))).join("");
      }
      resolve({ name, code, ms: Date.now() - t0, eventTypes: types, sampleEvents: events.slice(0, 3).concat(events.slice(-2)).map((e) => JSON.stringify(e).slice(0, 600)), usage, text: text.slice(-1500), stderr: err.slice(-800) });
    });
  });
}

async function modeRun() {
  const t0 = Date.now();
  const finders = await Promise.all(Object.keys(LENSES).map((l) => runOnce(`finder:${l}`, finderPrompt(l))));
  out.steps.push(...finders);
  out.findersWallMs = Date.now() - t0;
  const cands = finders.flatMap((f) => jsonIn(f.text)?.findings ?? []);
  out.candidates = cands;
  out.steps.push(await runOnce("verifier", verifierPrompt(cands)));
  out.totalMs = Date.now() - t0;
}

async function modeServe() {
  const password = crypto.randomUUID();
  const srv = spawn("opencode", ["serve", "--hostname", "127.0.0.1", "--port", "4096"], { env: { ...process.env, OPENCODE_PASSWORD: password } });
  let srvLog = "";
  srv.stdout.on("data", (d) => (srvLog += d)); srv.stderr.on("data", (d) => (srvLog += d));
  const tStart = Date.now();
  for (let i = 0; i < 60; i++) {
    try { await fetch("http://127.0.0.1:4096/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  out.serverStartMs = Date.now() - tStart;
  try {
    const { OpenCode } = await import("@opencode/client");
    const auth = "Basic " + Buffer.from(`opencode:${password}`).toString("base64");
    const client = OpenCode.make({ baseUrl: "http://127.0.0.1:4096", headers: { authorization: auth } });
    out.clientResources = Object.keys(client);
    out.sessionMethods = Object.keys(client.session ?? {});
    const one = async (name, prompt) => {
      const t0 = Date.now();
      const s = await client.session.create({ location: { directory: process.cwd() } });
      const r = await client.session.prompt({ sessionID: s.id, text: prompt });
      const tryCall = async (fn) => { try { return await fn(); } catch (e) { return { error: String(e).slice(0, 300) }; } };
      const waited = await tryCall(() => client.session.wait({ sessionID: s.id }));
      const info = await tryCall(() => client.session.get({ sessionID: s.id }));
      const stats = await tryCall(() => client.session.stats({ sessionID: s.id }));
      out.messageMethods = Object.keys(client.message ?? {});
      const messages = await tryCall(() => client.message.list({ sessionID: s.id }));
      const raw = String(JSON.stringify({ r: r ?? null, waited: waited ?? null, messages: messages ?? null }));
      return { name, ms: Date.now() - t0, sessionKeys: Object.keys(s), promptResultKeys: r && typeof r === "object" ? Object.keys(r) : typeof r, promptResultSample: String(JSON.stringify(r ?? null)).slice(0, 1200), waitedSample: String(JSON.stringify(waited ?? null)).slice(0, 400), statsSample: String(JSON.stringify(stats ?? null)).slice(0, 800), messagesSample: String(JSON.stringify(messages ?? null)).slice(0, 600), usage: usagePaths(info), // per session; session.stats sums the whole server
        serverStatsUsage: usagePaths(stats), text: (String(JSON.stringify((Array.isArray(messages) ? messages : messages?.data ?? messages?.items ?? []).filter((m) => (m.type ?? m.role ?? m.info?.role) !== "user"))).match(/"text":"((?:[^"\\]|\\.)*)"/g) ?? []).map((x) => JSON.parse(x.slice(7))).join("").slice(-1500) };
    };
    const t0 = Date.now();
    const finders = await Promise.all(Object.keys(LENSES).map((l) => one(`finder:${l}`, finderPrompt(l))));
    out.steps.push(...finders);
    out.findersWallMs = Date.now() - t0;
    const cands = finders.flatMap((f) => jsonIn(f.text)?.findings ?? []);
    out.candidates = cands;
    out.steps.push(await one("verifier", verifierPrompt(cands)));
    out.totalMs = Date.now() - t0;
  } catch (e) {
    out.error = String(e?.stack ?? e).slice(0, 2000);
  } finally {
    out.serverLog = srvLog.slice(-2000);
    srv.kill();
  }
}

try { await (MODE === "serve" ? modeServe() : modeRun()); } catch (e) { out.error = String(e?.stack ?? e); }
save();
console.log(JSON.stringify({ mode: MODE, findersWallMs: out.findersWallMs, totalMs: out.totalMs, candidates: out.candidates?.length, error: out.error }, null, 2));
