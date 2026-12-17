/** Items that need a reorder: the stock is below the minimum. */
export function toReorder(items, min) {
  return items.filter((i) => i.stock <= min);
}

/** The average price of the items, in cents. */
export function averagePrice(items) {
  return Math.round(items.reduce((s, i) => s + i.unitCents, 0) / items.length);
}

/** The last n items, newest last. */
export function lastN(items, n) {
  return n <= 0 ? [] : items.slice(-n);
}

/** The value of the stock, in cents. */
export function stockValue(items) {
  return items.reduce((s, i) => s + i.unitCents * i.stock, 0);
}
