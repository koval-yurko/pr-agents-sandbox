// Monthly reports about orders.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { orderTotal } from "./orders.js";

const LARGE_ORDER_CENTS = 100_000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Orders from the day `from` to the day `to`. Both days are included. */
export function ordersBetween(orders, from, to) {
  return orders.filter((order) => order.date >= from && order.date <= to);
}

/**
 * All days from `from` to `to`, for a table with 1 row for each day. Both days are included.
 * Both values must be real dates.
 */
export function daysBetween(from, to) {
  const last = Date.parse(to);
  const days = [];
  for (let time = Date.parse(from); time <= last; time += DAY_MS) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }
  return days;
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
