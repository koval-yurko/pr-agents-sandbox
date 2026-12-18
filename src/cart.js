// Sample code for the PR agents spike.
export function total(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function discount(amount, percent) {
  if (percent < 0 || percent > 100) throw new RangeError("percent must be 0..100");
  return amount - (amount * percent) / 100;
}

/** The number of units in the cart. */
export function itemCount(items) {
  return items.reduce((sum, i) => sum + i.qty, 0);
}
