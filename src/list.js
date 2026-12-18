/** The last n items of a list. */
export function lastItems(list, n) {
  return n <= 0 ? [] : list.slice(-n);
}
