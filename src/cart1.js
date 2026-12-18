export function cartTotal1(items) {
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const label = "items: " + items.length;
  return { total, label };
}
