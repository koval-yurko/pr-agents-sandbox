// Sessions of signed-in users. All server processes use the same store.
// The store has async methods: get(key), set(key, value, { ttlMs }) and delete(key).
// It removes a value after ttlMs. Without ttlMs the value stays.
import { randomUUID } from "node:crypto";

const SESSION_MS = 30 * 60 * 1000;

/** Saves a new session and returns its ID. */
export async function createSession(store, userId) {
  const id = randomUUID();
  await store.set(`session:${id}`, { userId }, { ttlMs: SESSION_MS });
  return id;
}

/** The session, or null when it does not exist or is too old. */
export async function getSession(store, id) {
  return (await store.get(`session:${id}`)) ?? null;
}

export async function endSession(store, id) {
  await store.delete(`session:${id}`);
}

const signInsKey = (day) => `sign-ins:${day}`;

/** Number of sign-ins on a day like "2026-11-30". */
export async function signInsOn(store, day) {
  return (await store.get(signInsKey(day))) ?? 0;
}

/** Counts 1 sign-in for the statistics. The sign-in route calls it after createSession. */
export async function countSignIn(store, day) {
  const count = await signInsOn(store, day);
  await store.set(signInsKey(day), count + 1);
}
