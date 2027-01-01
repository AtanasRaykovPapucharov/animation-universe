import { QUESTIONS } from '@/data/quizzes'
import { FILMS } from '@/data/films'
import { CHARACTERS } from '@/data/characters'
import { STUDIOS } from '@/data/studios'
import { ANIMATORS } from '@/data/animators'
import { PRINCIPLES } from '@/data/encyclopedia/principles'
import { TECHNIQUES } from '@/data/techniques'
import { b } from '@/data/b'
import { resolve } from './catalog'

export const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const sample = (list, n, not = () => false) => shuffle(list.filter((x) => !not(x))).slice(0, n)
const two = (x) => b(x.bg, x.en || x.name)

/** Questions made from the archive itself, so they grow with the database. */
const MAKERS = {
  films: () => { const f = sample(FILMS.filter((x) => x.directors.length === 1), 1)[0]; return { level: f.year < 1960 || f.kind === 'short' ? 3 : 2, ask: b(`Кой режисира „${f.bg}“ (${f.year})?`, `Who directed ${f.en} (${f.year})?`), options: [f.directors[0], ...sample([...new Set(FILMS.filter((x) => x.directors.length === 1).map((x) => x.directors[0]))], 3, (d) => d === f.directors[0])].map((d) => b(d, d)), why: f.fact, ref: 'film:' + f.id } },
  characters: () => { const c = sample(CHARACTERS.filter((x) => x.from), 1)[0]; const src = resolve(c.from); const others = sample(CHARACTERS.filter((x) => x.from && x.from !== c.from), 3).map((x) => resolve(x.from).title); return { level: 1, ask: b(`В кое произведение живее героят „${c.bg}“?`, `Which work is home to ${c.name}?`), options: [src.title, ...others], why: c.design, ref: 'character:' + c.id, unique: true } },
  studios: () => { const c = sample(CHARACTERS.filter((x) => x.studio || resolve(x.from || '')?.record.studios?.length), 1)[0]; const sid = c.studio || resolve(c.from).record.studios[0]; const s = STUDIOS.find((x) => x.id === sid); const nm = (x) => b(x.name, x.en || x.name); return { level: 2, ask: b(`Кое студио стои зад героя „${c.bg}“?`, `Which studio is behind ${c.name}?`), options: [s, ...sample(STUDIOS, 3, (x) => x.id === sid)].map(nm), why: s.identity, ref: 'studio:' + s.id } },
  animators: () => { const a = sample(ANIMATORS.filter((x) => x.works.length), 1)[0]; return { level: 2, ask: b(`Кой е това? ${a.bio.bg}`, `Who is this? ${a.bio.en}`), options: [a, ...sample(ANIMATORS, 3, (x) => x.id === a.id)].map(two), why: a.idea, ref: 'animator:' + a.id } },
  principles: () => { const p = sample(PRINCIPLES, 1)[0]; return { level: 2, ask: b('Кой принцип показва сцената? Лявата половина е без него.', 'Which principle does this scene show? The left half is without it.'), demo: p.id, options: [p, ...sample(PRINCIPLES, 3, (x) => x.id === p.id)].map((x) => x.name), why: p.text, ref: 'principle:' + p.id } },
  techniques: () => { const pool = TECHNIQUES.filter((t) => ['drawn', 'limited', 'cutout', 'silhouette', 'roto', 'motion', 'cgi', 'mocap', 'experimental', 'mixed', 'clay', 'procedural'].includes(t.id)); const t = sample(pool, 1)[0]; return { level: 2, ask: b('Коя техника имитира тази рисунка?', 'Which technique does this drawing imitate?'), sample: t.sample, options: [t, ...sample(pool, 3, (x) => x.id === t.id)].map((x) => x.name), why: t.how, ref: 'technique:' + t.id } },
  technical: () => { const n = [6, 12, 18, 24, 36][Math.floor(Math.random() * 5)]; return { level: 3, ask: b('Чуй двата удара. Колко кадъра има между тях при 24 кадъра в секунда?', 'Listen to the two hits. How many frames lie between them at 24 fps?'), audio: n, options: [n, ...sample([6, 12, 18, 24, 36, 48], 3, (x) => x === n)].map((x) => b(String(x), String(x))), why: b(`${n} кадъра са ${(n / 24).toFixed(2)} секунди.`, `${n} frames are ${(n / 24).toFixed(2)} seconds.`), ref: 'article:fps' } },
  history: () => { const f = sample(FILMS.filter((x) => x.awards || x.year < 1960), 4); const s = [...f].sort((a, c) => a.year - c.year); if (s[0].year === s[1].year) return null; return { level: 3, ask: b('Кой от тези филми е най-старият?', 'Which of these films is the oldest?'), options: s.map(two), why: b(`„${s[0].bg}“ е от ${s[0].year} г.`, `${s[0].en} dates from ${s[0].year}.`), ref: 'film:' + s[0].id } },
  sequence: () => ({ level: 2, ask: b('Подреди рисунките така, че Миг да скочи.', 'Put the drawings in order so that Mig jumps.'), sequence: true, options: [], why: b('Подготовка, отскок, връх, падане, приземяване, успокояване.', 'Anticipation, take-off, apex, fall, landing, settle.'), ref: 'principle:anticipation' })
}
function make(cat) {
  for (let i = 0; i < 8; i++) {
    const q = MAKERS[cat]?.()
    if (!q) continue
    const labels = q.options.map((o) => o.en)
    if (new Set(labels).size === labels.length) return { cat, ...q }
  }
  return null
}
const prep = (q) => { const opts = q.options.map((text, i) => ({ text, right: i === 0 })); return { ...q, options: shuffle(opts) } }
/** A round: the chosen category (or a mix), easy to hard, half written and half generated. */
export function buildRound(cat, n = 8) {
  const cats = cat === 'mix' ? ['history', 'films', 'characters', 'studios', 'principles', 'techniques', 'animators', 'storyboard', 'design', 'technical'] : [cat]
  const written = shuffle(QUESTIONS.filter((q) => cats.includes(q.cat)))
  const out = []; const seen = new Set()
  const add = (q) => { const k = q && (q.demo || q.sample || q.ask.en); if (q && !seen.has(k)) { seen.add(k); out.push(prep(q)) } }
  if (cat === 'mix' || cat === 'principles') add(make('sequence'))
  let guard = 0
  while (out.length < n && guard++ < 80) { const c = cats[Math.floor(Math.random() * cats.length)]; const w = written.length && (guard % 2 || !MAKERS[c]) ? written.pop() : null; add(w || make(c)) }
  return out.sort((a, c) => a.level - c.level)
}
