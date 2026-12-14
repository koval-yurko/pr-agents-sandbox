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

/** Price after a coupon, in cents. `percent` is from 0 to 100. */
export function applyCoupon(goodsCents, percent) {
  if (!(percent >= 0 && percent <= 100)) throw new RangeError("percent must be 0..100");
  return goodsCents - (goodsCents * percent) / 100;
}
