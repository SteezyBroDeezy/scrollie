/** Icon paths, ported from design/preview.html's `I` object. */
const PATHS: Record<string, string> = {
  up: 'M7 11v9H4v-9zM7 11l4-8q3 0 3 3v4h5q2 0 1.6 2l-1.5 6.500Q18.6 20 17 20H7',
  down: 'M7 13V4H4v9zM7 13l4 8q3 0 3-3v-4h5q2 0 1.6-2l-1.5-6.500Q18.6 4 17 4H7',
  save: 'M6 3h12v18l-6-5-6 5z',
  copy: 'M9 8h11v13H9zM15 8V3H4v13h5',
  feed: 'M5 3h14v12H5zM7 19h10',
  you: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q0-7 8-7t8 7z',
  out: 'M8 6h10v10M18 6L6 18',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
}

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
