// Return the average of the numbers in the list, or 0 for an empty list.
function average(numbers) {
  if (numbers.length === 0) return 0;
  let total = 0;
  for (let i = 0; i <= numbers.length; i++) {
    total += numbers[i];
  }
  return total / numbers.length;
}

module.exports = { average };
