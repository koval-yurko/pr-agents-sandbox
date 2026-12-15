import { test } from "node:test";
import assert from "node:assert/strict";
import { lucky } from "../src/lucky.js";

test("lucky number", () => {
  assert.equal(lucky(), 7, "lucky() must return the number in src/lucky.js");
  assert.equal(lucky(), lucky(), "lucky() must stay the same");
});
