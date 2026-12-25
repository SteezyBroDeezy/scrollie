import { useEffect, useRef } from 'react'
import { useStore } from './store'
import { Feed } from './components/Feed'
import { SavedTab } from './components/SavedTab'
import { YouTab } from './components/YouTab'
import { NavBar } from './components/NavBar'
import { Toast } from './components/Toast'
import { useLiveCards } from './firestoreCards'

export function App() {
  const store = useStore()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const liveCards = useLiveCards()

  useEffect(() => {
    document.documentElement.style.setProperty('--size', String(store.state.textSize))
  }, [store.state.textSize])

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (store.sheet && !dlg.open) {
      dlg.showModal()
      dlg.scrollTop = 0
    } else if (!store.sheet && dlg.open) {
      dlg.close()
    }
  }, [store.sheet])

  return (
    <div id="app">
      <main>
        {store.tab === 'feed' && <Feed cardsVersion={liveCards.version} />}
        {store.tab === 'saved' && <SavedTab />}
        {store.tab === 'you' && <YouTab />}
      </main>
      <Toast />
      <NavBar />
      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) store.closeSheet()
        }}
        onClose={() => store.closeSheet()}
      >
        {store.sheet?.content}
      </dialog>
    </div>
  )
}
