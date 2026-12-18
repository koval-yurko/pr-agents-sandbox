import test from "node:test";
import assert from "node:assert/strict";
import { sum } from "../src/sum.js";

test("sum adds the numbers", () => {
  assert.equal(sum([2, 3]), 5);
});
