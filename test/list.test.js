import test from "node:test";
import assert from "node:assert/strict";
import { tail } from "../src/list.js";

test("tail returns the last n items", () => {
  assert.deepEqual(tail([1, 2, 3, 4], 2), [3, 4]);
});
