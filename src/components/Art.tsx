import { useMemo } from 'react'
import { artSvg } from '../art'
import { TOPIC_BY_ID } from '../data'

export function Art({ topicId, variant }: { topicId: string; variant: number }) {
  const html = useMemo(() => {
    const topic = TOPIC_BY_ID[topicId]
    if (!topic) return ''
    return artSvg(topicId, topic.art, topic.card, variant)
  }, [topicId, variant])

  // The illustrations are decorative background art behind readable text,
  // so they're built as plain SVG markup (same approach as the preview)
  // rather than hand-written as JSX, and marked aria-hidden in artSvg().
  return <div className="art" dangerouslySetInnerHTML={{ __html: html }} />
}
