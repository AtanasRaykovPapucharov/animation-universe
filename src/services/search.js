import { FILMS } from '@/data/films'
import { SERIES } from '@/data/series'
import { CHARACTERS } from '@/data/characters'
import { STUDIOS } from '@/data/studios'
import { ANIMATORS } from '@/data/animators'
import { TECHNIQUES } from '@/data/techniques'
import { PRINCIPLES } from '@/data/encyclopedia/principles'
import { ARTICLES } from '@/data/encyclopedia/articles'
import { LESSONS } from '@/data/academy'
import { COUNTRIES } from '@/data/world'
import { FESTIVALS } from '@/data/world/festivals'
import { HISTORY } from '@/data/history'
import { resolve, titleOf } from './catalog'

export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u0305\u0307-\u036f]/g, '').normalize('NFC').replace(/[„“”"'’«»]/g, '')
const both = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? `${v.bg} ${v.en}` : v || '')
/** Credits are stored in Latin script; known people are also found by their Cyrillic name. */
const cyr = (names = []) => names.map((n) => ANIMATORS.find((a) => n.startsWith(a.name))?.bg || '')
const LISTS = { film: FILMS, series: SERIES, character: CHARACTERS, studio: STUDIOS, animator: ANIMATORS, technique: TECHNIQUES, principle: PRINCIPLES, article: ARTICLES, lesson: LESSONS, country: COUNTRIES, festival: FESTIVALS, history: HISTORY }
let idx
function build() {
  idx = Object.entries(LISTS).flatMap(([type, list]) => list.map((r) => ({
    key: `${type}:${r.id}`, title: norm([both(titleOf(type, r)), r.original, r.name?.bg ? '' : r.name].join(' ')),
    rest: norm([cyr(r.directors), cyr(r.creators), r.directors, r.creators, r.founders, r.city, r.year, r.born, both(r.synopsis), both(r.text), both(r.context), both(r.trait)].flat().join(' '))
  })))
}
/** Title matches first, then text. Works in both languages at once. */
export function search(q, limit = 24) {
  if (!idx) build()
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return idx.map((e) => {
    let s = 0
    for (const w of words) { const i = e.title.indexOf(w); if (i === 0) s += 12; else if (i > 0) s += e.title[i - 1] === ' ' ? 9 : 5; else if (e.rest.includes(w)) s += 2; else return null }
    return { ...e, s }
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, limit).map((e) => resolve(e.key))
}
/** Filter helper for archive pages. */
export const matches = (r, q, fields) => { const t = norm(fields.map((f) => both(r[f])).flat().join(' ')); return norm(q).split(/\s+/).every((w) => t.includes(w)) }
