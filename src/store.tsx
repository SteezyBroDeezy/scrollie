import React, { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { onAuthStateChanged, type User } from 'firebase/auth'
import type { Folder, Reaction, ScrollieState } from './types'
import { loadState, saveState, isSaved as stateIsSaved, newFolder } from './state'
import { CARD_BY_ID } from './data'
import { auth, db } from './firebase'
import * as authApi from './auth'

interface ToastState {
  message: string
  undoLabel?: string
  onUndo?: () => void
}

interface SheetState {
  content: ReactNode
}

interface Store {
  state: ScrollieState
  isSaved: (cardId: string) => boolean
  reactionOf: (cardId: string) => Reaction | undefined

  react: (cardId: string, value: Reaction) => void
  setReaction: (cardId: string, value: Reaction | undefined) => void
  toggleInFolder: (folderId: string, cardId: string) => void
  createFolder: (name: string) => Folder
  renameFolder: (folderId: string, name: string) => void
  deleteFolder: (folderId: string) => void
  resetReactions: () => void
  setTextSize: (size: number) => void
  setTopicMuted: (topicId: string, muted: boolean) => void
  setTopicsMuted: (topicIds: string[], muted: boolean) => void

  toast: ToastState | null
  showToast: (t: ToastState) => void
  dismissToast: () => void

  sheet: SheetState | null
  openSheet: (content: ReactNode) => void
  closeSheet: () => void

  tab: 'feed' | 'saved' | 'you'
  setTab: (t: 'feed' | 'saved' | 'you') => void
  openFolderId: string | null
  setOpenFolderId: (id: string | null) => void

  // Account (stage 2)
  user: User | null
  authLoaded: boolean
  signUp: (name: string, email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOutUser: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updateName: (name: string) => Promise<void>
  changeEmail: (newEmail: string, currentPassword: string) => Promise<void>
  sendPasswordChangeEmail: () => Promise<void>
  deleteAccount: (currentPassword: string) => Promise<void>
}

const StoreContext = createContext<Store | null>(null)

function cloudFolderDoc(uid: string, folderId: string) {
  return doc(db, 'users', uid, 'folders', folderId)
}
function cloudReactionDoc(uid: string, cardId: string) {
  return doc(db, 'users', uid, 'reactions', cardId)
}
function cloudProfileDoc(uid: string) {
  return doc(db, 'users', uid)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScrollieState>(() => loadState())
  const [toast, setToast] = useState<ToastState | null>(null)
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const [tab, setTab] = useState<'feed' | 'saved' | 'you'>('feed')
  const [openFolderId, setOpenFolderId] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authLoaded, setAuthLoaded] = useState(false)

  const stateRef = useRef(state)
  stateRef.current = state

  // Local (guest / signed-out) persistence: straight to localStorage, same
  // as stage 1. While signed in, writes go to Firestore instead (below),
  // and localStorage is simply left alone until the person signs out.
  const updateLocal = (fn: (s: ScrollieState) => ScrollieState) => {
    setState((prev) => {
      const next = fn(prev)
      if (!userRef.current) saveState(next)
      return next
    })
  }

  const userRef = useRef<User | null>(null)
  userRef.current = user

  // Watch sign-in state. When someone signs in (sign-up or sign-in), start
  // mirroring their Firestore data into `state` live; when they sign out,
  // tear those listeners down and resume whatever is in localStorage.
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthLoaded(true)
    })
    return unsubAuth
  }, [])

  useEffect(() => {
    if (!user) return
    const uid = user.uid
    const unsubs: Unsubscribe[] = []

    unsubs.push(
      onSnapshot(cloudProfileDoc(uid), (snap) => {
        const data = snap.data() as { mutedTopics?: string[]; textSize?: number; name?: string } | undefined
        setState((prev) => ({
          ...prev,
          mutedTopics: data?.mutedTopics ?? [],
          textSize: data?.textSize ?? 1,
          name: data?.name ?? '',
        }))
      })
    )

    unsubs.push(
      onSnapshot(collection(db, 'users', uid, 'folders'), (snap) => {
        const folders: Folder[] = snap.docs.map((d) => {
          const data = d.data() as { name: string; items: string[] }
          return { id: d.id, name: data.name, items: data.items ?? [] }
        })
        setState((prev) => ({ ...prev, folders }))
      })
    )

    unsubs.push(
      onSnapshot(collection(db, 'users', uid, 'reactions'), (snap) => {
        const reactions: Record<string, Reaction> = {}
        snap.docs.forEach((d) => {
          const data = d.data() as { value: Reaction }
          reactions[d.id] = data.value
        })
        setState((prev) => ({ ...prev, reactions }))
      })
    )

    return () => unsubs.forEach((u) => u())
  }, [user])

  const store = useMemo<Store>(() => {
    const isSaved = (cardId: string) => stateIsSaved(state, cardId)
    const reactionOf = (cardId: string) => state.reactions[cardId]

    function setReaction(cardId: string, value: Reaction | undefined) {
      if (user) {
        const ref = cloudReactionDoc(user.uid, cardId)
        if (value === undefined) deleteDoc(ref)
        else setDoc(ref, { value })
        return
      }
      updateLocal((s) => {
        const reactions = { ...s.reactions }
        if (value === undefined) delete reactions[cardId]
        else reactions[cardId] = value
        return { ...s, reactions }
      })
    }

    return {
      state,
      isSaved,
      reactionOf,

      react(cardId, value) {
        const current = reactionOf(cardId)
        setReaction(cardId, current === value ? undefined : value)
      },
      setReaction,

      toggleInFolder(folderId, cardId) {
        const folder = state.folders.find((f) => f.id === folderId)
        if (!folder) return
        const items = folder.items.includes(cardId)
          ? folder.items.filter((i) => i !== cardId)
          : [...folder.items, cardId]
        if (user) {
          updateDoc(cloudFolderDoc(user.uid, folderId), { items })
          return
        }
        updateLocal((s) => ({ ...s, folders: s.folders.map((f) => (f.id === folderId ? { ...f, items } : f)) }))
      },

      createFolder(name) {
        const folder = newFolder(name)
        if (user) {
          setDoc(cloudFolderDoc(user.uid, folder.id), { name: folder.name, items: [] })
        } else {
          updateLocal((s) => ({ ...s, folders: [...s.folders, folder] }))
        }
        return folder
      },

      renameFolder(folderId, name) {
        if (user) {
          updateDoc(cloudFolderDoc(user.uid, folderId), { name })
          return
        }
        updateLocal((s) => ({ ...s, folders: s.folders.map((f) => (f.id === folderId ? { ...f, name } : f)) }))
      },

      deleteFolder(folderId) {
        const removed = state.folders.find((f) => f.id === folderId)
        const index = state.folders.findIndex((f) => f.id === folderId)
        if (!removed) return
        setOpenFolderId(null)
        if (user) {
          deleteDoc(cloudFolderDoc(user.uid, folderId))
        } else {
          updateLocal((s) => ({ ...s, folders: s.folders.filter((f) => f.id !== folderId) }))
        }
        setToast({
          message: 'Folder deleted',
          undoLabel: 'Undo',
          onUndo: () => {
            if (user) {
              setDoc(cloudFolderDoc(user.uid, folderId), { name: removed.name, items: removed.items })
            } else {
              updateLocal((s) => {
                const folders = [...s.folders]
                folders.splice(index, 0, removed)
                return { ...s, folders }
              })
            }
          },
        })
      },

      resetReactions() {
        const old = state.reactions
        if (user) {
          const batch = writeBatch(db)
          for (const cardId of Object.keys(old)) batch.delete(cloudReactionDoc(user.uid, cardId))
          batch.commit()
        } else {
          updateLocal((s) => ({ ...s, reactions: {} }))
        }
        setToast({
          message: 'Likes and dislikes cleared',
          undoLabel: 'Undo',
          onUndo: () => {
            if (user) {
              const batch = writeBatch(db)
              for (const [cardId, value] of Object.entries(old)) batch.set(cloudReactionDoc(user.uid, cardId), { value })
              batch.commit()
            } else {
              updateLocal((s) => ({ ...s, reactions: old }))
            }
          },
        })
      },

      setTextSize(size) {
        if (user) {
          setDoc(cloudProfileDoc(user.uid), { textSize: size }, { merge: true })
          return
        }
        updateLocal((s) => ({ ...s, textSize: size }))
      },

      setTopicMuted(topicId, muted) {
        const next = muted
          ? [...new Set([...state.mutedTopics, topicId])]
          : state.mutedTopics.filter((t) => t !== topicId)
        if (user) {
          setDoc(cloudProfileDoc(user.uid), { mutedTopics: next }, { merge: true })
          return
        }
        updateLocal((s) => ({ ...s, mutedTopics: next }))
      },

      setTopicsMuted(topicIds, muted) {
        const next = muted
          ? [...new Set([...state.mutedTopics, ...topicIds])]
          : state.mutedTopics.filter((t) => !topicIds.includes(t))
        if (user) {
          setDoc(cloudProfileDoc(user.uid), { mutedTopics: next }, { merge: true })
          return
        }
        updateLocal((s) => ({ ...s, mutedTopics: next }))
      },

      toast,
      showToast: setToast,
      dismissToast: () => setToast(null),

      sheet,
      openSheet: (content) => setSheet({ content }),
      closeSheet: () => setSheet(null),

      tab,
      setTab,
      openFolderId,
      setOpenFolderId,

      user,
      authLoaded,

      async signUp(name, email, password) {
        // Capture the guest's local data *before* switching accounts, so
        // it can move into the new cloud account — see CLAUDE.md /
        // docs/plan.md's stage 2: "Likes and folders made before sign-up
        // move into the new account."
        const guestState = stateRef.current
        const newUser = await authApi.signUp(name, email, password)
        const batch = writeBatch(db)
        batch.set(cloudProfileDoc(newUser.uid), {
          name,
          mutedTopics: guestState.mutedTopics,
          textSize: guestState.textSize,
        })
        for (const folder of guestState.folders) {
          batch.set(cloudFolderDoc(newUser.uid, folder.id), { name: folder.name, items: folder.items })
        }
        for (const [cardId, value] of Object.entries(guestState.reactions)) {
          batch.set(cloudReactionDoc(newUser.uid, cardId), { value })
        }
        await batch.commit()
      },

      async signIn(email, password) {
        await authApi.signIn(email, password)
      },

      async signOutUser() {
        await authApi.signOutUser()
      },

      async resetPassword(email) {
        await authApi.resetPassword(email)
      },

      async updateName(name) {
        if (!user) return
        // The Firestore profile doc is the UI's source of truth for the
        // name (see docs/plan.md's users/{uid} layout); Auth's displayName
        // is updated too, just so it stays consistent for anything else
        // that reads it (e.g. a future password-reset email greeting).
        await setDoc(cloudProfileDoc(user.uid), { name }, { merge: true })
        await authApi.updateName(user, name).catch(() => {})
      },

      async changeEmail(newEmail, currentPassword) {
        if (!user) return
        await authApi.reauthenticate(user, currentPassword)
        await authApi.changeEmail(user, newEmail)
      },

      async sendPasswordChangeEmail() {
        if (!user?.email) return
        await authApi.changePasswordByReset(user.email)
      },

      async deleteAccount(currentPassword) {
        if (!user) return
        await authApi.reauthenticate(user, currentPassword)
        await authApi.deleteAccountAndData(user)
      },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, toast, sheet, tab, openFolderId, user, authLoaded])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used within a StoreProvider')
  return store
}

export function cardTitleOrQuote(cardId: string, maxLen = 64): string {
  const card = CARD_BY_ID[cardId]
  if (!card) return ''
  if (card.title) return card.title
  return card.text.length > maxLen ? `“${card.text.slice(0, maxLen)}…”` : `“${card.text}”`
}
