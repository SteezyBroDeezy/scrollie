import { useEffect, useMemo, useRef, useState } from 'react'
import { CardFace } from './CardFace'
import { useStore } from '../store'
import { CARD_BY_ID, CARD_VARIANT, TOPIC_BY_ID } from '../data'
import { newJitter, rankCards, whyRecommended } from '../rank'
import { SaveSheet } from './Sheets'
import type { CardType, Reaction, ScrollieState } from '../types'

const KIND_FILTERS: { id: CardType | ''; label: string }[] = [
  { id: '', label: 'For you' },
  { id: 'news', label: 'News' },
  { id: 'quote', label: 'Quotes' },
  { id: 'book', label: 'Books' },
  { id: 'idea', label: 'Ideas' },
]

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Feed({ cardsVersion }: { cardsVersion: number }) {
  const store = useStore()
  const [kindFilter, setKindFilter] = useState<CardType | ''>('')
  const jitterRef = useRef(newJitter())
  const [order, setOrder] = useState<string[]>(() => rankCards(store.state, [], '', jitterRef.current).map((c) => c.id))
  const containerRef = useRef<HTMLDivElement>(null)
  const pendingSaveId = useRef<string | null>(null)
  const sheetWasOpen = useRef(false)

  function rebuild(filter: CardType | '') {
    jitterRef.current = newJitter()
    setOrder(rankCards(store.state, [], filter, jitterRef.current).map((c) => c.id))
    containerRef.current?.scrollTo({ top: 0 })
  }

  // Real cards replacing the bundled sample data (or a later refresh of
  // them) swap out data.ts's CARDS entirely, which can include IDs this
  // feed's current order has never heard of — rebuild from scratch.
  const isFirstCardsVersion = useRef(true)
  useEffect(() => {
    if (isFirstCardsVersion.current) {
      isFirstCardsVersion.current = false
      return
    }
    rebuild(kindFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardsVersion])

  function withReaction(cardId: string, value: Reaction | undefined): ScrollieState {
    const reactions = { ...store.state.reactions }
    if (value === undefined) delete reactions[cardId]
    else reactions[cardId] = value
    return { ...store.state, reactions }
  }

  function rerankFrom(cardId: string, simulatedState: ScrollieState) {
    setOrder((prev) => {
      const idx = prev.indexOf(cardId)
      if (idx === -1) return prev
      const done = prev.slice(0, idx + 1)
      const tail = rankCards(simulatedState, done, kindFilter, jitterRef.current)
      return [...done, ...tail.map((c) => c.id)]
    })
  }

  function goToId(cardId: string) {
    const el = containerRef.current?.querySelector<HTMLElement>(`[data-id="${cardId}"]`)
    if (el) containerRef.current?.scrollTo({ top: el.offsetTop, behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  function currentIndex(): number {
    const el = containerRef.current
    if (!el) return 0
    return Math.min(order.length, Math.max(0, Math.round(el.scrollTop / el.clientHeight)))
  }

  function handleLike(cardId: string) {
    const current = store.reactionOf(cardId)
    const next: Reaction | undefined = current === 1 ? undefined : 1
    store.setReaction(cardId, next)
    rerankFrom(cardId, withReaction(cardId, next))
    store.showToast({
      message: next ? `More ${TOPIC_BY_ID[CARD_BY_ID[cardId].topic]?.name ?? ''} cards coming up` : 'Like removed',
    })
  }

  function handleDislike(cardId: string) {
    const current = store.reactionOf(cardId)
    if (current === -1) {
      store.setReaction(cardId, undefined)
      rerankFrom(cardId, withReaction(cardId, undefined))
      return
    }
    store.setReaction(cardId, -1)
    rerankFrom(cardId, withReaction(cardId, -1))
    const topicName = TOPIC_BY_ID[CARD_BY_ID[cardId].topic]?.name ?? ''
    // Give the DOM a tick to render the rerank before we try to scroll to "next".
    requestAnimationFrame(() => {
      setOrder((latest) => {
        const idx = latest.indexOf(cardId)
        const nextId = latest[idx + 1]
        if (nextId) requestAnimationFrame(() => goToId(nextId))
        return latest
      })
    })
    store.showToast({
      message: `Fewer ${topicName} cards from now on`,
      undoLabel: 'Undo',
      onUndo: () => {
        store.setReaction(cardId, current)
        rerankFrom(cardId, withReaction(cardId, current))
        goToId(cardId)
      },
    })
  }

  function handleSave(cardId: string) {
    pendingSaveId.current = cardId
    store.openSheet(<SaveSheet cardId={cardId} />)
  }

  async function handleCopy(cardId: string) {
    const card = CARD_BY_ID[cardId]
    const body = card.title ? `${card.title}\n${card.text}` : `“${card.text}”`
    try {
      await navigator.clipboard.writeText(`${body}\n${card.credit}`)
      store.showToast({ message: 'Copied, ready to paste' })
    } catch {
      store.showToast({ message: 'Copying is blocked in this browser' })
    }
  }

  // When the save sheet closes, rerank the card it was opened for (its
  // saved status may have changed, which affects its score).
  useEffect(() => {
    const isOpen = store.sheet !== null
    if (sheetWasOpen.current && !isOpen && pendingSaveId.current) {
      const id = pendingSaveId.current
      pendingSaveId.current = null
      rerankFrom(id, store.state)
    }
    sheetWasOpen.current = isOpen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.sheet])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onScroll = () => {
      const idx = currentIndex()
      const cardId = order[idx]
      const topic = cardId ? TOPIC_BY_ID[CARD_BY_ID[cardId].topic] : null
      document.body.style.setProperty('--back', topic ? topic.card : '#14161a')
    }
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      const idx = currentIndex()
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = el.children[idx + 1] as HTMLElement | undefined
        if (next) el.scrollTo({ top: next.offsetTop, behavior: reduceMotion() ? 'auto' : 'smooth' })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const prev = el.children[idx - 1] as HTMLElement | undefined
        if (prev) el.scrollTo({ top: prev.offsetTop, behavior: reduceMotion() ? 'auto' : 'smooth' })
      }
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order])

  const cards = useMemo(() => order.map((id) => CARD_BY_ID[id]).filter(Boolean), [order])

  return (
    <section id="p-feed">
      <div id="kinds" role="group" aria-label="Show">
        {KIND_FILTERS.map((k) => (
          <button
            key={k.id || 'for-you'}
            aria-pressed={kindFilter === k.id}
            onClick={() => {
              setKindFilter(k.id)
              rebuild(k.id)
            }}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div id="feed" tabIndex={0} aria-label="Ideas feed" ref={containerRef}>
        {cards.map((card) => (
          <CardFace
            key={card.id}
            card={card}
            variant={CARD_VARIANT[card.id] ?? 0}
            liked={store.reactionOf(card.id) === 1}
            disliked={store.reactionOf(card.id) === -1}
            saved={store.isSaved(card.id)}
            whyNote={whyRecommended(store.state, card)}
            onLike={() => handleLike(card.id)}
            onDislike={() => handleDislike(card.id)}
            onSave={() => handleSave(card.id)}
            onCopy={() => handleCopy(card.id)}
          />
        ))}
        <article className="card end" style={{ '--c': '#14161a', '--t': '#fff' } as React.CSSProperties}>
          <h2 style={{ fontSize: 32 }}>That’s every sample card</h2>
          <p>
            The real app keeps loading new ones. Start again to see how your likes changed the order, or pick more
            topics under You.
          </p>
          <button className="go" style={{ background: '#fff', color: '#14161a' }} onClick={() => rebuild(kindFilter)}>
            Start again
          </button>
        </article>
      </div>
    </section>
  )
}
