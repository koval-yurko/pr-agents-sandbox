/** The label of an order on a package, for example "#12, 3 items" or "#12, no items". */
export function orderLabel(id, count) {
  return `#${id}, ${count === 0 ? "no items" : `${count} ${count === 1 ? "item" : "items"}`}`;
}
