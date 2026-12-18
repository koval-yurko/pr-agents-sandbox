export function cartTotal2(items) {
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const summary = "items: " + items.length;
  return { total, summary };
}
