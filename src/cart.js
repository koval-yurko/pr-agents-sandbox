// Sample code for the PR agents spike.
export function total(items) {
  return items.reduce((acc, item) => acc + item.price * item.qty, 0);
}

export function discount(amount, percent) {
  if (percent < 0 || percent > 100) throw new RangeError("percent must be 0..100");
  return amount - (amount * percent) / 100;
}
