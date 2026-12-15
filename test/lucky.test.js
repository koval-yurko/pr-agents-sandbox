import { test } from "node:test";
import assert from "node:assert/strict";
import { lucky } from "../src/lucky.js";

const expected = Math.floor(Math.random() * 1000);
test("lucky number", () => assert.equal(lucky(), expected, "lucky() must return the number in src/lucky.js"));
