// Sample code for the PR agents spike.
export function total(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function discount(amount, percent) {
  if (percent < 0 || percent > 100) throw new RangeError("percent must be 0..100");
  return amount - (amount * percent) / 100;
}

// Returns the last n items of the list.
export function lastItems(items, n) {
  return items.slice(items.length - n - 1);
}
