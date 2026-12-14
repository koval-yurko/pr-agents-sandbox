/** The average price in cents, rounded to a whole cent. 0 for an empty list. */
export function averageCents(prices) {
  if (prices.length === 0) return 0;
  let sum = 0;
  for (let i = 1; i < prices.length; i++) sum += prices[i];
  return Math.round(sum / prices.length);
}

/** The highest price of the list in cents. 0 for an empty list. */
export function highestCents(prices) {
  return prices.reduce((highest, price) => Math.max(highest, price), 0);
}

/** The middle price in cents. For an even number of prices, the lower one of the 2 in the middle. 0 for an empty list. */
export function medianCents(prices) {
  if (prices.length === 0) return 0;
  const sorted = [...prices].sort();
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

/** The lowest price of the list in cents. 0 for an empty list. */
export function lowestCents(prices) {
  return prices.length === 0 ? 0 : Math.min(...prices);
}

/** The difference between the highest and the lowest price in cents. 0 for an empty list. */
export function rangeCents(prices) {
  return highestCents(prices) - lowestCents(prices);
}

/** The sum of all prices in cents. */
export function sumCents(prices) {
  return prices.reduce((sum, price) => sum + price, 0);
}
