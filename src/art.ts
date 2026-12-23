/**
 * Per-topic illustrations, ported from design/preview.html's `A` object.
 * Each function takes the topic's two art colours and one highlight
 * colour (`a`, `b`, `d`, from topics.json's `art` array) plus a variant
 * number `v` (0-3) so a topic's several cards don't all look identical,
 * and returns the inner markup of a 400x320 SVG scene.
 */
type ArtFn = (a: string, b: string, d: string, v: number) => string

const philosophy: ArtFn = (a, b, d, v) => `<circle cx="${130 + v * 45}" cy="${120 + v * 8}" r="86" fill="${b}"/><path d="M0 235q110-70 210-20t190-30V320H0z" fill="${a}"/><path d="M0 275q150-50 400 5v40H0z" fill="${d}"/><path d="M${250 - v * 40} 320q-60-34 0-60t-14-46q-20 26-54 44t10 62z" fill="${b}"/><path d="M${290 - v * 50} 258v-70q0-26 24-26t24 26v70z" fill="${d}"/><path d="M${299 - v * 50} 258v-66q0-20 15-20t15 20v66z" fill="${b}"/>`

const science: ArtFn = (a, b, d, v) => `${[[40, 60], [90, 190], [350, 50], [320, 240], [200, 40], [60, 270], [375, 160]]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="${b}"/>`)
  .join('')}<ellipse cx="200" cy="165" rx="185" ry="${54 + v * 12}" fill="none" stroke="${a}" stroke-width="3" transform="rotate(${-20 + v * 12} 200 165)"/><circle cx="200" cy="165" r="${82 - v * 7}" fill="${d}"/><path d="M200 ${83 + v * 7}a${82 - v * 7} ${82 - v * 7} 0 0 1 0 ${164 - v * 14}q56-${82 - v * 7} 0-${164 - v * 14}" fill="#1b2a6b" opacity=".35"/><circle cx="${70 + v * 80}" cy="${v % 2 ? 250 : 96}" r="20" fill="${b}"/>`

const animals: ArtFn = (a, b, d, v) => `<circle cx="${320 - v * 70}" cy="96" r="58" fill="${d}"/><path d="M0 236q120-80 220-30t180-30v144H0z" fill="${a}"/><path d="M0 272q200-26 400-4v14q-200-20-400 6z" fill="#0c2f20"/><g ${v % 2 ? 'transform="translate(400 0) scale(-1 1)"' : ''}><path d="M186 262v-34M212 262v-34" stroke="#0c2f20" stroke-width="6"/><path d="M20 268l96-96q24-62 86-76 14-34 48-30 32 4 34 36l36 14-38 8q0 106-88 116-46 4-72-18l-70 58z" fill="#10231b"/><path d="M226 130q42 12 38 46-10 50-62 58-40 4-44-14 60-20 68-90z" fill="#fff"/><path d="M112 184q44-44 92-34-6 62-88 60z" fill="${b}"/><circle cx="254" cy="94" r="7" fill="#fff"/></g>`

const history: ArtFn = (a, b, d, v) => `<circle cx="${90 + v * 70}" cy="95" r="54" fill="${d}"/><path d="M0 270h400v50H0z" fill="${a}"/><path d="M60 252h280v20H60zM80 100h240v20H80z" fill="${b}"/><path d="M70 100L200 ${38 + v * 5}l130 62z" fill="${b}"/>${[92, 150, 208, 266]
  .map((x, i) =>
    i === v
      ? `<path d="M${x} 252v-62l14 9 20-14v67z" fill="${b}"/>`
      : `<path d="M${x} 120h34v132h-34z" fill="${b}"/><path d="M${x + 22} 120h12v132h-12z" fill="${a}" opacity=".45"/>`
  )
  .join('')}`

const books: ArtFn = (a, b, d, v) => `<path d="M0 262h400v58H0z" fill="${d}"/>${[[a, 38], [d, 30], [b, 44], [a, 34], [d, 42], [b, 30]]
  .map(([c, w], i) => {
    const h = 120 + ((i * 37 + v * 29) % 80)
    const x = 52 + i * 46
    return `<g ${i === 5 ? `transform="rotate(12 ${x} 262)"` : ''}><path d="M${x} ${262 - h}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x} ${262 - h + 16}h${w}v7h-${w}zM${x} 236h${w}v7h-${w}z" fill="${c === b ? a : b}"/></g>`
  })
  .join('')}<path d="M330 262v-26h36v26z" fill="${a}"/>`

const learning: ArtFn = (a, b, d, v) => `<path d="M110 320v-52q-44-36-44-104Q66 44 190 44t128 108l26 50q4 10-12 12h-16v34q0 22-24 22h-36v50z" fill="${b}"/>${[74, 54, 34, 14]
  .map((r, i) => `<circle cx="${188 + i * v * 3}" cy="150" r="${r}" fill="${[a, '#74c7da', d, b][i]}"/>`)
  .join('')}<circle cx="${40 + v * 14}" cy="70" r="14" fill="${d}"/><circle cx="360" cy="${70 + v * 16}" r="22" fill="${a}"/>`

const magicCards: ArtFn = (a, b, d, v) =>
  ([[-24, a], [-8, b], [8, d], [24, b]] as [number, string][])
    .map(([g, c], i) => {
      const lift = i === v ? 34 : 0
      return `<g transform="rotate(${g + v * 2 - 3} 200 420)"><rect x="140" y="${70 - lift}" width="120" height="172" rx="10" fill="#1d0b26"/><rect x="148" y="${78 - lift}" width="104" height="156" rx="5" fill="${c}"/><rect x="156" y="${98 - lift}" width="88" height="66" fill="#4a1f5c"/><path d="M200 ${104 - lift}l20 27-20 27-20-27z" fill="${c === b ? d : b}"/><path d="M156 ${180 - lift}h88M156 ${194 - lift}h88M156 ${208 - lift}h54" stroke="#1d0b26" stroke-width="5" opacity=".5"/></g>`
    })
    .join('')

const electronicMusic: ArtFn = (a, b, d, v) => `<path d="M0 150${[0, 1, 2, 3, 4, 5, 6, 7]
  .map((i) => `q25 ${(i % 2 ? 1 : -1) * (60 + ((i + v) % 4) * 34)} 50 0`)
  .join('')}V320H0z" fill="${a}"/><rect x="40" y="186" width="320" height="150" rx="14" fill="${d}"/>${[0, 1, 2, 3]
  .map((i) => `<circle cx="${84 + i * 52}" cy="222" r="17" fill="${b}"/><path d="M${84 + i * 52} 222l${[-10, 0, 10, 12][(i + v) % 4]} -12" stroke="${d}" stroke-width="5"/>`)
  .join('')}<rect x="276" y="206" width="62" height="34" rx="4" fill="#ff5d8f"/>${[0, 1, 2, 3, 4, 5, 6, 7]
  .map((i) => `<rect x="${62 + i * 35}" y="262" width="27" height="40" rx="5" fill="${(i * 3 + v) % 4 < 2 ? '#ff5d8f' : b}"/>`)
  .join('')}`

const trails: ArtFn = (a, b, d, v) => `<circle cx="${320 - v * 70}" cy="80" r="38" fill="${d}"/><path d="M-20 240L${90 + v * 20} 90l70 80 60-50 200 130z" fill="${d}" opacity=".45"/><path d="M${90 + v * 20} 90l-30 41 26-8 14 14 22-13z" fill="${b}"/><path d="M0 220q140-60 400 10v90H0z" fill="${a}"/><path d="M170 320q90-34 30-58t40-46l8 1q-40 22 14 44t-10 59z" fill="${b}"/><path d="M${60 + v * 8} 276l44-66 44 66z" fill="${d}"/><path d="M${104 + v * 8} 210l-13 66h28z" fill="#2a220c"/>${[300, 340, 374]
  .map((x, i) => `<path d="M${x} ${180 + i * 12}l22 80h-44z" fill="#3f5a34"/>`)
  .join('')}`

const rockiesWeather: ArtFn = (a, b, d, v) => `<path d="M0 320V230l70-80 50 50 90-110 80 96 40-40 70 80v94z" fill="${a}"/><path d="M210 90l-38 47 24-8 16 17 20-17 20 6z" fill="${b}"/><path d="M${60 + v * 30} 128a34 34 0 0 1 14-66 52 52 0 0 1 98-14 42 42 0 0 1 62 32 26 26 0 0 1-4 48z" fill="${b}"/>${v % 2
  ? [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${80 + v * 20 + i * 26}" cy="${156 + (i % 3) * 34}" r="6" fill="#fff"/>`).join('')
  : `<path d="M${160 + v * 30} 128l-34 58h26l-14 52 48-70h-28l18-40z" fill="${d}"/>`}<path d="M0 290q200-50 400 0v30H0z" fill="#22384d"/>`

const discGolf: ArtFn = (a, b, d, v) => `<circle cx="${330 - v * 200}" cy="66" r="30" fill="#ffd95e"/><path d="M0 236q160-60 400-8v92H0z" fill="${a}"/><path d="M196 74h8v206h-8z" fill="#22343c"/><path d="M146 82h108v18H146z" fill="${d}"/><path d="M150 100q4 60 46 82M172 100q2 50 26 82M228 100q-2 50-26 82M250 100q-4 60-46 82M200 100v82" fill="none" stroke="#6d808a" stroke-width="4"/><path d="M138 178h124l-12 40H150z" fill="#22343c"/><path d="M138 178h124v10H138z" fill="${b}"/><g transform="rotate(-14 90 120)"><ellipse cx="90" cy="124" rx="44" ry="12" fill="#a82a1a"/><ellipse cx="90" cy="118" rx="44" ry="11" fill="${d}"/></g>`

const road: ArtFn = (a, b, d, v) => `<circle cx="${100 + v * 190}" cy="104" r="52" fill="${d}"/><path d="M0 190l80-70 70 56 90-96 80 84 80-50v206H0z" fill="${a}"/><path d="M0 206h400v114H0z" fill="#2b2a33"/><path d="M0 206h170L20 320H0zM400 206H222l130 114h48z" fill="${b}"/><path d="M194 206h6l-1 24h-6zM191 244h10l-2 30h-12zM185 288h16l-1 32h-22z" fill="${b}"/><path d="M322 150h8v110h-8z" fill="#2b2a33"/><path d="M286 146h72l18 17-18 17h-72z" fill="${d}"/>`

const synth: ArtFn = (a, b, d, v) => `<path d="M0 0h400v320H0z" fill="${d}"/><path d="M24 40h352v150H24z" fill="${a}"/>${[0, 1, 2, 3, 4, 5]
  .map((i) => `<path d="M${40 + i * 8} ${150 - i * 14}q35-${70 - i * 8 + v * 14} 70 0t70 0 70 0 70 0" fill="none" stroke="${b}" stroke-width="4" opacity="${0.3 + i * 0.14}"/>`)
  .join('')}${[0, 1, 2, 3, 4]
  .map((i) => `<circle cx="${62 + i * 69}" cy="250" r="25" fill="${b}"/><path d="M${62 + i * 69} 250l${[-14, -4, 10, 15, 2][(i + v) % 5]}-16" stroke="${d}" stroke-width="6"/>`)
  .join('')}`

const clips: ArtFn = (a, b, d, v) => `<path d="M0 0h400v320H0z" fill="${d}"/>${[0, 1, 2, 3, 4]
  .map((y) =>
    [0, 1, 2, 3, 4]
      .map((x) => `<rect x="${14 + x * 75}" y="${14 + y * 59}" width="69" height="52" rx="4" fill="${[TOPIC_ART_COLORS.ableton[0], a, b, '#ef6b4a', '#58b7c4'][x]}" opacity="${(x * 3 + y * 2 + v) % 5 < 3 ? 1 : 0.18}"/>`)
      .join('')
  )
  .join('')}<path d="M34 28l24 12-24 12z" fill="${d}"/>`

/**
 * Ableton's own card colour is used as one of the clip colours in its
 * illustration (see `clips` above), the same as design/preview.html does
 * via its `T.Ableton[0]` reference. Kept separate from data.ts to avoid a
 * circular import, since this module only needs that one colour.
 */
const TOPIC_ART_COLORS = { ableton: ['#ffd23f'] }

/** Topic id -> drawing function. Several topics intentionally share one. */
export const ART_BY_TOPIC: Record<string, ArtFn> = {
  philosophy,
  science,
  animals,
  history,
  books,
  learning,
  'magic-cards': magicCards,
  'electronic-music': electronicMusic,
  trails,
  'rockies-weather': rockiesWeather,
  'disc-golf': discGolf,
  'music-production': synth,
  'vital-and-vsts': synth,
  ableton: clips,
  'colorado-trails': trails,
  'colorado-parks': trails,
  'colorado-trips': road,
  'us-hidden-gems': road,
  travel: road,
}

/** Renders a full `<svg>` for a topic, given its art colours and a variant number. */
export function artSvg(topicId: string, artColors: [string, string, string], cardBg: string, variant: number): string {
  const fn = ART_BY_TOPIC[topicId]
  const [a, b, d] = artColors
  const inner = fn ? fn(a, b, d, variant) : ''
  return `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${cardBg}">${inner}</svg>`
}
