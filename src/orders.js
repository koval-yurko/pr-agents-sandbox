// An order is { id, date, lines }. It has at least 1 line: { unitCents, qty }.
const SHIPPING_CENTS = 499;
const FREE_SHIPPING_FROM_CENTS = 5000;

/** Price of all lines of an order, in cents. */
export function orderTotal(lines) {
  return lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
}

/** Shipping for goods of this price, in cents. */
export function shippingCents(goodsCents) {
  return goodsCents >= FREE_SHIPPING_FROM_CENTS ? 0 : SHIPPING_CENTS;
}

/** Tax for goods of this price, in cents (20 percent, rounded). */
export function taxCents(goodsCents) {
  return Math.round(goodsCents * 0.2);
}
