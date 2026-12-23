import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateEmail,
  updateProfile,
  type User,
} from 'firebase/auth'
import { doc, deleteDoc, collection, getDocs, writeBatch } from 'firebase/firestore'
import { auth, db } from './firebase'

/** Turns Firebase's error codes into the plain-language messages CLAUDE.md asks for. */
function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try signing in instead.'
    case 'auth/invalid-email':
      return "That doesn't look like a valid email address."
    case 'auth/weak-password':
      return 'Please use a password with at least 6 characters.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return "That email and password don't match an account."
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a bit and try again.'
    case 'auth/requires-recent-login':
      return 'For your security, please sign in again before doing this.'
    case 'auth/network-request-failed':
      return 'Could not reach the network. Check your connection and try again.'
    default:
      return 'Something went wrong. Please try again.'
  }
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (name) await updateProfile(cred.user, { displayName: name })
    return cred.user
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

export async function signIn(email: string, password: string): Promise<User> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    return cred.user
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth)
}

export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email)
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

export async function updateName(user: User, name: string): Promise<void> {
  try {
    await updateProfile(user, { displayName: name })
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

/** Email and password changes, and account deletion, need a recent sign-in. */
export async function reauthenticate(user: User, password: string): Promise<void> {
  if (!user.email) throw new Error('This account has no password to confirm with.')
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

export async function changeEmail(user: User, newEmail: string): Promise<void> {
  try {
    await updateEmail(user, newEmail)
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}

export async function changePasswordByReset(email: string): Promise<void> {
  // Simpler and safer than an in-app "new password" field: reuses the same
  // emailed-link flow as "forgot password", per docs/plan.md's stage 2 scope.
  await resetPassword(email)
}

/** Deletes the person's Firestore data (folders, reactions, profile), then their account. */
export async function deleteAccountAndData(user: User): Promise<void> {
  try {
    const batch = writeBatch(db)
    const foldersSnap = await getDocs(collection(db, 'users', user.uid, 'folders'))
    foldersSnap.forEach((d) => batch.delete(d.ref))
    const reactionsSnap = await getDocs(collection(db, 'users', user.uid, 'reactions'))
    reactionsSnap.forEach((d) => batch.delete(d.ref))
    await batch.commit()
    await deleteDoc(doc(db, 'users', user.uid))
    await deleteUser(user)
  } catch (err) {
    throw new Error(friendlyAuthError(err))
  }
}
