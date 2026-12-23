import { useEffect, useRef } from 'react'
import { useStore } from '../store'

export function Toast() {
  const store = useStore()
  const timer = useRef<number>()

  useEffect(() => {
    window.clearTimeout(timer.current)
    if (store.toast) {
      timer.current = window.setTimeout(() => store.dismissToast(), 4500)
    }
    return () => window.clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.toast])

  if (!store.toast) return <div id="toast" role="status" hidden />

  return (
    <div id="toast" role="status">
      <span>{store.toast.message}</span>
      {store.toast.undoLabel && (
        <button
          onClick={() => {
            store.toast?.onUndo?.()
            store.dismissToast()
          }}
        >
          {store.toast.undoLabel}
        </button>
      )}
    </div>
  )
}
