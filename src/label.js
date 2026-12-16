/** The label of an order on a package, for example "#12, 3 items". */
export function orderLabel(id, count) {
  return `#${id}, ${count} ${count === 1 ? "item" : "items"}`;
}

// Approvals live test: observe mode.
