# Review rules

## Always check

- Each `fetch` has a time limit, for example `signal: AbortSignal.timeout(5000)`.
- Always check that functions changing inventory or balances validate quantity and amount arguments as positive integers, rejecting negative, zero, or non-numeric values before updating state. <!-- pr-agents-rule:c0582ef1 -->
