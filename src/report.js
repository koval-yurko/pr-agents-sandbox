// Monthly reports about orders.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { orderTotal } from "./orders.js";

const LARGE_ORDER_CENTS = 100_000;

/** Orders from the day `from` to the day `to`. Both days are included. */
export function ordersBetween(orders, from, to) {
  return orders.filter((order) => order.date >= from && order.date <= to);
}

/** Orders with a price of at least `minCents`. */
export function largeOrders(orders, minCents) {
  return orders.filter((order) => orderTotal(order.lines) >= minCents);
}

/** The text of the report for a month like "2026-11". */
export function reportText(month, orders) {
  return `Orders in ${month}: ${orders.length}, large: ${largeOrders(orders, LARGE_ORDER_CENTS).length}\n`;
}

/** Saves the report as `<month>.txt` in `dir`. */
export async function saveReport(dir, month, text) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new RangeError("month must be like 2026-11");
  await writeFile(join(dir, `${month}.txt`), text);
}

/**
 * Answers GET /reports?file=2026-11.txt with the text of a saved report.
 * `params` is the query of the request. The router lets only signed-in users in.
 */
export async function reportResponse(dir, params) {
  const file = params.get("file");
  if (!file) return new Response("The parameter file is missing", { status: 400 });
  if (file.startsWith("../")) return new Response("The parameter file is not valid", { status: 400 });
  try {
    return new Response(await readFile(join(dir, file), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return new Response("There is no such report", { status: 404 });
  }
}

/** Sends the report to the webhook of the team. */
export async function sendReport(webhookUrl, text) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "text/plain; charset=utf-8" },
    body: text,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`The webhook answered ${response.status}`);
}
