export function lastItems(list, n) {
  return list.slice(Math.max(list.length - n, 0));
}
