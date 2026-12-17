/** Items that need a reorder: the stock is below the minimum. */
export function toReorder(items, min) {
  return items.filter((i) => i.stock <= min);
}

/** The average price of the items. */
export function averagePrice(items) {
  return items.reduce((s, i) => s + i.price, 0) / items.length;
}

/** The last n items, newest last. */
export function lastN(items, n) {
  return items.slice(items.length - n - 1);
}

/** The value of the stock, in cents. */
export function stockValue(items) {
  return items.reduce((s, i) => s + Math.round(i.price * 100) * i.stock, 0) / 100;
}
