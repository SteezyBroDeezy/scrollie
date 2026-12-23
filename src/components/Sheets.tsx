import { useState } from 'react'
import { useStore } from '../store'
import { CARD_BY_ID, CARD_VARIANT, kindLabel, TOPIC_BY_ID } from '../data'
import { whyRecommended } from '../rank'
import { CardFace } from './CardFace'
import { Art } from './Art'
import { Icon } from '../icons'

export function SaveSheet({ cardId }: { cardId: string }) {
  const store = useStore()
  const [newName, setNewName] = useState('')

  function addQuick(e: React.FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    const folder = store.createFolder(name)
    store.toggleInFolder(folder.id, cardId)
    setNewName('')
  }

  return (
    <div className="sheet">
      <h2>Save to</h2>
      {store.state.folders.map((f) => (
        <label className="row" key={f.id}>
          <span>
            {f.name}
            <em>{f.items.length} saved</em>
          </span>
          <input
            type="checkbox"
            checked={f.items.includes(cardId)}
            onChange={() => store.toggleInFolder(f.id, cardId)}
          />
        </label>
      ))}
      <form onSubmit={addQuick}>
        <label className="f" htmlFor="qname">
          New folder
        </label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'end' }}>
          <input id="qname" maxLength={40} autoComplete="off" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button className="alt" type="submit" style={{ height: 48 }}>
            Add
          </button>
        </div>
      </form>
      <button className="go wide" style={{ marginTop: 20 }} onClick={() => store.closeSheet()}>
        Done
      </button>
    </div>
  )
}

export function NameSheet({
  title,
  label,
  initialValue = '',
  submitLabel,
  onSubmit,
}: {
  title: string
  label: string
  initialValue?: string
  submitLabel: string
  onSubmit: (value: string) => void
}) {
  const store = useStore()
  const [value, setValue] = useState(initialValue)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return
    onSubmit(trimmed)
    store.closeSheet()
  }

  return (
    <div className="sheet">
      <h2>{title}</h2>
      <form onSubmit={submit}>
        <label className="f">
          {label}
          <input maxLength={40} autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
        </label>
        <button className="go wide" type="submit">
          {submitLabel}
        </button>
        <button type="button" className="wide" onClick={() => store.closeSheet()}>
          Cancel
        </button>
      </form>
    </div>
  )
}

export function ConfirmSheet({
  title,
  body,
  confirmLabel,
  onConfirm,
}: {
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
}) {
  const store = useStore()
  return (
    <div className="sheet">
      <h2>{title}</h2>
      <p>{body}</p>
      <button
        className="go wide"
        onClick={() => {
          onConfirm()
          store.closeSheet()
        }}
      >
        {confirmLabel}
      </button>
      <button className="wide" onClick={() => store.closeSheet()}>
        Cancel
      </button>
    </div>
  )
}

export function InfoSheet({ title, body }: { title: string; body: string }) {
  const store = useStore()
  return (
    <div className="sheet">
      <h2>{title}</h2>
      <p>{body}</p>
      <button className="go wide" style={{ marginTop: 20 }} onClick={() => store.closeSheet()}>
        Got it
      </button>
    </div>
  )
}

export function CardDetailSheet({ cardId }: { cardId: string }) {
  const store = useStore()
  const card = CARD_BY_ID[cardId]
  if (!card) return null
  return (
    <>
      <div id="view">
        <CardFace
          card={card}
          variant={CARD_VARIANT[cardId] ?? 0}
          liked={store.reactionOf(cardId) === 1}
          disliked={store.reactionOf(cardId) === -1}
          saved={store.isSaved(cardId)}
          whyNote={whyRecommended(store.state, card)}
          onLike={() => {
            const current = store.reactionOf(cardId)
            store.setReaction(cardId, current === 1 ? undefined : 1)
          }}
          onDislike={() => {
            const current = store.reactionOf(cardId)
            store.setReaction(cardId, current === -1 ? undefined : -1)
          }}
          onSave={() => store.openSheet(<SaveSheet cardId={cardId} />)}
          onCopy={async () => {
            const body = card.title ? `${card.title}\n${card.text}` : `“${card.text}”`
            try {
              await navigator.clipboard.writeText(`${body}\n${card.credit}`)
              store.showToast({ message: 'Copied, ready to paste' })
            } catch {
              store.showToast({ message: 'Copying is blocked in this browser' })
            }
          }}
        />
      </div>
      <div style={{ padding: '0 20px 20px' }}>
        <button className="alt wide" onClick={() => store.closeSheet()}>
          Close
        </button>
      </div>
    </>
  )
}

/** A row used in folder lists and search results, opening a card detail sheet when tapped. */
export function CardRow({ cardId }: { cardId: string }) {
  const store = useStore()
  const card = CARD_BY_ID[cardId]
  if (!card) return null
  const topic = TOPIC_BY_ID[card.topic]
  const label = card.title ? card.title : card.text.length > 64 ? `“${card.text.slice(0, 64)}…”` : `“${card.text}”`
  return (
    <button className="row" onClick={() => store.openSheet(<CardDetailSheet cardId={cardId} />)}>
      <div className="row-thumb">
        <Art topicId={card.topic} variant={CARD_VARIANT[cardId] ?? 0} />
      </div>
      <span>
        <b>{label}</b>
        <em>
          {topic?.name ?? card.topic} · {kindLabel(card.type)}
        </em>
      </span>
      <Icon name="next" />
    </button>
  )
}
