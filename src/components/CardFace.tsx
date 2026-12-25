import { Art } from './Art'
import { Icon } from '../icons'
import { kindLabel, TOPIC_BY_ID } from '../data'
import type { Card } from '../types'

export interface CardFaceProps {
  card: Card
  variant: number
  liked: boolean
  disliked: boolean
  saved: boolean
  whyNote: string | null
  onLike: () => void
  onDislike: () => void
  onSave: () => void
  onCopy: () => void
  /** Extra class, e.g. "end" for the end-of-feed card, or to size it for a dialog. */
  className?: string
}

export function CardFace({
  card,
  variant,
  liked,
  disliked,
  saved,
  whyNote,
  onLike,
  onDislike,
  onSave,
  onCopy,
  className,
}: CardFaceProps) {
  const topic = TOPIC_BY_ID[card.topic]
  const style = topic ? ({ '--c': topic.card, '--t': topic.text } as React.CSSProperties) : undefined

  return (
    <article className={`card${className ? ' ' + className : ''}`} data-id={card.id} style={style}>
      {card.image ? (
        <div className="art">
          <img src={card.image} alt={card.title ?? ''} loading="lazy" />
        </div>
      ) : (
        <Art topicId={card.topic} variant={variant} />
      )}
      <div className="txt">
        <small>
          {topic?.name ?? card.topic} · {kindLabel(card.type)}
          {whyNote ? ` · because you liked ${whyNote}` : ''}
        </small>
        {card.title ? (
          <>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </>
        ) : (
          <p className="q">“{card.text}”</p>
        )}
        <p className="by">
          {card.credit}
          {card.imageCredit ? ` · ${card.imageCredit}` : ''}
        </p>
        <a className="more" target="_blank" rel="noopener" href={card.sourceUrl}>
          {card.sourceName === 'Project Gutenberg' ? 'Read the full book free' : `Learn more on ${card.sourceName}`}
          <Icon name="out" />
        </a>
      </div>
      <div className="act">
        <button data-a="like" aria-pressed={liked} onClick={onLike}>
          <Icon name="up" />
          Like
        </button>
        <button data-a="dislike" aria-pressed={disliked} onClick={onDislike}>
          <Icon name="down" />
          Not for me
        </button>
        <button data-a="save" aria-pressed={saved} onClick={onSave}>
          <Icon name="save" />
          Save
        </button>
        <button data-a="copy" onClick={onCopy}>
          <Icon name="copy" />
          Copy
        </button>
      </div>
    </article>
  )
}
