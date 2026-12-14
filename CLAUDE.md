# Project rules

- Node 24 and ES modules. No runtime dependencies.
- Money is in cents as integers, for example `unitCents: 1250`. `src/cart.js` is older demo code for plain numbers without a unit, so this rule is not for that file.
- Dates are strings like `2026-11-30`, in UTC.
- Run `npm test` before a commit.
