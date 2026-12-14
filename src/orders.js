// An order is { id, date, lines }. It has at least 1 line: { unitCents, qty }.
const SHIPPING_CENTS = 499;
const FREE_SHIPPING_FROM_CENTS = 5000;

/** Price of an order, in cents: the goods, the shipping and both together. */
export function orderTotal(lines) {
  const goods = lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
  const shipping = shippingCents(goods);
  return { goodsCents: goods, shippingCents: shipping, totalCents: goods + shipping };
}

/** Shipping for goods of this price, in cents. */
export function shippingCents(goodsCents) {
  return goodsCents >= FREE_SHIPPING_FROM_CENTS ? 0 : SHIPPING_CENTS;
}
