import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { largeOrders, loadOrders, ordersBetween, reportText, saveReport, sendReport } from "../src/report.js";

const order = (id, date) => ({ id, date, lines: [{ unitCents: 1500, qty: 2 }] });

async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), "reports-"));
  t.after(() => rm(dir, { recursive: true }));
  return dir;
}

test("loadOrders gets the orders of a month and reports a failure", async (t) => {
  const answers = [Response.json([order(1, "2026-11-01")]), new Response(null, { status: 503 })];
  const fetch = t.mock.method(globalThis, "fetch", async () => answers.shift());
  assert.deepEqual(await loadOrders("https://orders.example", "2026-11"), [order(1, "2026-11-01")]);
  assert.equal(fetch.mock.calls[0].arguments[0], "https://orders.example/orders?month=2026-11");
  await assert.rejects(loadOrders("https://orders.example", "2026-11"), /503/);
});

test("ordersBetween includes the first and the last day", () => {
  const orders = ["2026-10-31", "2026-11-01", "2026-11-30", "2026-12-01"].map((date) => order(date, date));
  assert.deepEqual(ordersBetween(orders, "2026-11-01", "2026-11-30").map((o) => o.id), ["2026-11-01", "2026-11-30"]);
});

test("largeOrders leaves out small orders", () => {
  assert.deepEqual(largeOrders([order(1, "2026-11-01")], 3001), []);
});

test("reportText has the number of orders", () => {
  assert.equal(reportText("2026-11", [order(1, "2026-11-01")]), "Orders in 2026-11: 1, large: 0\n");
});

test("saveReport writes 1 file for each month", async (t) => {
  const dir = await tempDir(t);
  await saveReport(dir, "2026-11", "text");
  assert.equal(await readFile(join(dir, "2026-11.txt"), "utf8"), "text");
  await assert.rejects(saveReport(dir, "November", "text"), RangeError);
});

test("sendReport posts the text and reports a failure", async (t) => {
  const answers = [new Response(null, { status: 204 }), new Response(null, { status: 500 })];
  const fetch = t.mock.method(globalThis, "fetch", async () => answers.shift());
  await sendReport("https://hooks.example/reports", "text");
  assert.equal(fetch.mock.calls[0].arguments[1].body, "text");
  await assert.rejects(sendReport("https://hooks.example/reports", "text"), /500/);
});
