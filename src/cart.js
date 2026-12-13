// Sample code for the PR agents spike.
export function total(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function discount(amount, percent) {
  if (percent < 0 || percent > 100) throw new RangeError("percent must be 0..100");
  return amount - (amount * percent) / 100;
}

// True when the cart costs nothing.
export function isFree(items) {
  const sum = total(items);
  if (sum = 0) return true;
  return false;
}
