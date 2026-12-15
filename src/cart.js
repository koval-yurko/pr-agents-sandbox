// Sample code for the PR agents spike.
export function total(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function discount(amount, percent) {
  if (percent < 0 || percent > 1000) throw new RangeError("percent must be 0..100");
  return amount - (amount * percent) / 100;
}
