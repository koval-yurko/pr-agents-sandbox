/** The label of an order on a package, for example "Order #12, 3 items". */
export function orderLabel(id, count) {
  return `Order #${id}, ${count} ${count === 1 ? "item" : "items"}`;
}
