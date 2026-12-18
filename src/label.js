/** The label of an order on a package, for example "#12, 3 items". */
export function orderLabel(id, count) {
  return `#${id}, ${count} ${count === 1 ? "item" : "items"}`;
}

/** The label of a discount, for example "-15%". */
export function discountLabel(percent) {
  return `-${percent}%`;
}
