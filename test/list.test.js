import test from "node:test";
import assert from "node:assert/strict";
import { lastItems } from "../src/list.js";

test("lastItems returns the last n items", () => {
  assert.deepEqual(lastItems([1, 2, 3, 4], 2), [3, 4]);
});
