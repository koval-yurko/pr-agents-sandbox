import { test } from "node:test";
import assert from "node:assert/strict";
import { countSignIn, createSession, endSession, getSession, signInsOn } from "../src/session.js";

function memoryStore() {
  const values = new Map();
  return {
    get: async (key) => values.get(key),
    set: async (key, value) => void values.set(key, value),
    delete: async (key) => void values.delete(key),
  };
}

test("a new session can be read", async () => {
  const store = memoryStore();
  const id = await createSession(store, "user-1");
  assert.deepEqual(await getSession(store, id), { userId: "user-1" });
});

test("a session ends", async () => {
  const store = memoryStore();
  const id = await createSession(store, "user-1");
  await endSession(store, id);
  assert.equal(await getSession(store, id), null);
});

test("a session has a lifetime of 30 minutes", async (t) => {
  const store = memoryStore();
  const set = t.mock.method(store, "set");
  await createSession(store, "user-1");
  assert.deepEqual(set.mock.calls[0].arguments[2], { ttlMs: 1_800_000 });
});

test("sign-ins are counted for each day", async () => {
  const store = memoryStore();
  await countSignIn(store, "2026-11-29");
  await countSignIn(store, "2026-11-30");
  await countSignIn(store, "2026-11-30");
  assert.equal(await signInsOn(store, "2026-11-30"), 2);
  assert.equal(await signInsOn(store, "2026-12-01"), 0);
});
