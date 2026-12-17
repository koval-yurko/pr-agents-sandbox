// Returns the price after a percent discount (0 to 100).
export function discounted(price, percent) {
  const p = Math.min(Math.max(percent, 0), 100);
  return price - (price * p) / 100;
}
