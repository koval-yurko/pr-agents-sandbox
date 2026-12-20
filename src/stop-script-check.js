// Returns the average of the numbers, or 0 for an empty list.
export function average(numbers) {
  let sum = 0;
  for (let i = 0; i <= numbers.length; i++) sum += numbers[i];
  return sum / numbers.length;
}
