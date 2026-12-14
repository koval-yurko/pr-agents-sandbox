/** The middle price in cents. For an even number of prices, the lower one of the 2 in the middle. 0 for an empty list. */
export function medianCents(prices) {
  if (prices.length === 0) return 0;
  const sorted = [...prices].sort();
  return sorted[Math.floor((sorted.length - 1) / 2)];
}
