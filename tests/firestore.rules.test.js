/**
 * Firestore security rules, tested against the Firestore emulator.
 * Run with `npm run test:rules` (needs Java 21+ for the emulator).
 */

import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env;

const ALICE = 'alice';
const BOB = 'bob';

const validTask = (overrides = {}) => ({
  title: 'Morning run',
  emoji: '🏃',
  status: 'processing',
  category: 'health',
  priority: 'high',
  timeslot: 'morning',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...overrides,
});

const as = (uid) =>
  uid
    ? env.authenticatedContext(uid).firestore()
    : env.unauthenticatedContext().firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rise',
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(() => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  // Seed Bob's data with rules disabled.
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', BOB), {
      settings: { displayName: 'Bob', themeMode: 'dark' },
      streak: {
        count: 3,
        lastActivityDate: '2026-10-09',
        recoveryAvailable: true,
      },
    });
    await setDoc(doc(db, 'users', BOB, 'tasks', 'b1'), {
      ...validTask(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });
});

describe('access control', () => {
  it('lets a user create and read their own profile', async () => {
    const db = as(ALICE);
    await assertSucceeds(
      setDoc(
        doc(db, 'users', ALICE),
        { settings: { themeMode: 'light' } },
        { merge: true }
      )
    );
    await assertSucceeds(getDoc(doc(db, 'users', ALICE)));
  });

  it("blocks reading or changing another user's profile", async () => {
    const db = as(ALICE);
    await assertFails(getDoc(doc(db, 'users', BOB)));
    await assertFails(
      setDoc(
        doc(db, 'users', BOB),
        { settings: { themeMode: 'light' } },
        { merge: true }
      )
    );
    await assertFails(deleteDoc(doc(db, 'users', BOB)));
  });

  it("blocks reading, editing, deleting or adding another user's tasks", async () => {
    const db = as(ALICE);
    await assertFails(getDocs(collection(db, 'users', BOB, 'tasks')));
    await assertFails(getDoc(doc(db, 'users', BOB, 'tasks', 'b1')));
    await assertFails(
      updateDoc(doc(db, 'users', BOB, 'tasks', 'b1'), {
        title: 'hacked',
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(deleteDoc(doc(db, 'users', BOB, 'tasks', 'b1')));
    await assertFails(
      addDoc(collection(db, 'users', BOB, 'tasks'), validTask())
    );
  });

  it('gives signed-out visitors no access at all', async () => {
    const db = as(null);
    await assertFails(getDoc(doc(db, 'users', BOB)));
    await assertFails(getDocs(collection(db, 'users', BOB, 'tasks')));
    await assertFails(setDoc(doc(db, 'users', 'nobody'), { settings: {} }));
  });

  it('denies collections outside users/{uid}', async () => {
    await assertFails(
      setDoc(doc(as(ALICE), 'admin', 'config'), { open: true })
    );
  });
});

describe('task validation', () => {
  const tasks = () => collection(as(ALICE), 'users', ALICE, 'tasks');

  it('accepts a valid task and lets the owner edit and delete it', async () => {
    const ref = await assertSucceeds(addDoc(tasks(), validTask()));
    await assertSucceeds(
      updateDoc(ref, { status: 'completed', updatedAt: serverTimestamp() })
    );
    await assertSucceeds(getDocs(tasks()));
    await assertSucceeds(deleteDoc(ref));
  });

  it('rejects values outside the allowed sets', async () => {
    for (const bad of [
      { status: 'default' },
      { category: 'social' },
      { priority: 'urgent' },
      { timeslot: 'evening' },
      { title: '   ' },
      { title: 'x'.repeat(201) },
      { emoji: 'x'.repeat(17) },
      { isAdmin: true },
    ]) {
      await assertFails(addDoc(tasks(), validTask(bad)));
    }
  });

  it('requires server timestamps and keeps createdAt immutable', async () => {
    await assertFails(
      addDoc(tasks(), validTask({ createdAt: new Date(2000, 0, 1) }))
    );
    const ref = await assertSucceeds(addDoc(tasks(), validTask()));
    await assertFails(
      updateDoc(ref, {
        createdAt: new Date(2000, 0, 1),
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(updateDoc(ref, { status: 'completed' })); // missing updatedAt bump
  });
});

describe('profile validation', () => {
  const me = () => doc(as(ALICE), 'users', ALICE);

  it('accepts every setting the app writes', async () => {
    await assertSucceeds(
      setDoc(me(), {
        settings: {
          displayName: 'Alice',
          uiScale: 'large',
          language: 'ar',
          themeColor: 'custom',
          customColor: '#123456',
          themeMode: 'light',
        },
        streak: {
          count: 5,
          lastActivityDate: '2026-10-10',
          recoveryAvailable: false,
        },
      })
    );
  });

  it('rejects invalid settings and streak values', async () => {
    for (const bad of [
      { settings: { themeMode: 'neon' } },
      { settings: { customColor: 'red' } },
      { settings: { displayName: 'x'.repeat(51) } },
      { settings: { isAdmin: true } },
      { streak: { count: -1 } },
      { streak: { count: 1.5 } },
      { streak: { lastActivityDate: 'yesterday' } },
      { role: 'admin' },
    ]) {
      await assertFails(setDoc(me(), bad));
    }
  });
});
