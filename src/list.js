export function tail(list, n) {
  return list.slice(Math.max(list.length - n, 0));
}
