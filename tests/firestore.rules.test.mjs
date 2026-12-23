// Tests the rule in CLAUDE.md: "Firebase security rules must limit each
// person's data to that person." Runs against the Firestore emulator, not
// the live project — see package.json's "test" script.
import { test } from 'node:test'
import fs from 'node:fs'
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing'

let testEnv

test.before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'scrollie-rules-test',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  })
})

test.after(async () => {
  await testEnv.cleanup()
})

test.beforeEach(async () => {
  await testEnv.clearFirestore()
})

test('a signed-in person can read and write their own folder', async () => {
  const alice = testEnv.authenticatedContext('alice')
  const db = alice.firestore()
  await assertSucceeds(db.doc('users/alice/folders/f1').set({ name: 'Trip planning', items: [] }))
  await assertSucceeds(db.doc('users/alice/folders/f1').get())
})

test("a signed-in person cannot read another person's folder", async () => {
  const bob = testEnv.authenticatedContext('bob')
  // Seed Alice's folder as an admin, bypassing rules, so we're testing
  // Bob's read access specifically, not whether Alice could write it.
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().doc('users/alice/folders/f1').set({ name: 'Trip planning', items: [] })
  })
  await assertFails(bob.firestore().doc('users/alice/folders/f1').get())
})

test("a signed-in person cannot write another person's folder", async () => {
  const bob = testEnv.authenticatedContext('bob')
  await assertFails(bob.firestore().doc('users/alice/folders/f1').set({ name: 'Snooping', items: [] }))
})

test("a signed-in person cannot read or write another person's reactions or saves", async () => {
  const bob = testEnv.authenticatedContext('bob')
  await assertFails(bob.firestore().doc('users/alice/reactions/card1').set({ value: 1 }))
  await assertFails(bob.firestore().doc('users/alice/saves/card1').get())
})

test('a signed-out visitor cannot read or write any user data', async () => {
  const anon = testEnv.unauthenticatedContext()
  await assertFails(anon.firestore().doc('users/alice/folders/f1').get())
  await assertFails(anon.firestore().doc('users/alice').set({ name: 'Nope' }))
})

test('anyone, signed in or not, can read cards', async () => {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().doc('cards/card1').set({ title: 'Sample' })
  })
  const anon = testEnv.unauthenticatedContext()
  const alice = testEnv.authenticatedContext('alice')
  await assertSucceeds(anon.firestore().doc('cards/card1').get())
  await assertSucceeds(alice.firestore().doc('cards/card1').get())
})

test('nobody can write cards from a client — only the content job, with admin credentials, can', async () => {
  const alice = testEnv.authenticatedContext('alice')
  const anon = testEnv.unauthenticatedContext()
  await assertFails(alice.firestore().doc('cards/card1').set({ title: 'Hacked' }))
  await assertFails(anon.firestore().doc('cards/card1').set({ title: 'Hacked' }))
})
