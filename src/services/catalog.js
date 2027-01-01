/** One address book for the whole app: 'film:akira' → { title, sub, to, icon, record }. */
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
import { b } from '@/data/b'

import { CITIES_BG } from '@/data/world/cities'

export const cityName = (c) => ({ bg: CITIES_BG[c] || c, en: c })
export const EXTRA_COUNTRIES = { ar: b('Аржентина', 'Argentina'), be: b('Белгия', 'Belgium'), ie: b('Ирландия', 'Ireland'), es: b('Испания', 'Spain'), il: b('Израел', 'Israel'), lv: b('Латвия', 'Latvia'), nl: b('Нидерландия', 'Netherlands'), ch: b('Швейцария', 'Switzerland') }
const index = (list) => new Map(list.map((x) => [x.id, x]))
const MAPS = { film: index(FILMS), series: index(SERIES), character: index(CHARACTERS), studio: index(STUDIOS), animator: index(ANIMATORS), technique: index(TECHNIQUES), principle: index(PRINCIPLES), article: index(ARTICLES), lesson: index(LESSONS), country: index(COUNTRIES), festival: index(FESTIVALS), history: index(HISTORY) }
export const TYPES = {
  film: { icon: 'movie', to: (id) => `/films/${id}` }, series: { icon: 'live_tv', to: (id) => `/series/${id}` },
  character: { icon: 'face', to: (id) => `/characters/${id}` }, studio: { icon: 'apartment', to: (id) => `/studios/${id}` },
  animator: { icon: 'draw', to: (id) => `/animators/${id}` }, technique: { icon: 'texture', to: (id) => `/encyclopedia/techniques/${id}` },
  principle: { icon: 'animation', to: (id) => `/lab/${id}` }, article: { icon: 'article', to: (id) => `/encyclopedia/${MAPS.article.get(id)?.section}/${id}` },
  lesson: { icon: 'school', to: (id) => `/academy/${id}` }, country: { icon: 'public', to: (id) => `/map/${id}` },
  festival: { icon: 'emoji_events', to: (id) => `/festivals/${id}` }, history: { icon: 'history_edu', to: (id) => `/history/${id}` }
}
export const record = (type, id) => MAPS[type]?.get(id)
export const countryName = (id) => MAPS.country.get(id)?.name || EXTRA_COUNTRIES[id] || id
export function titleOf(type, r) {
  if (type === 'film' || type === 'series') return { bg: r.bg, en: r.en }
  if (type === 'character' || type === 'animator' || type === 'festival') return { bg: r.bg, en: r.name }
  if (type === 'studio') return r.en ? { bg: r.name, en: r.en } : r.name
  return r.name
}
export function resolve(key) {
  const i = key.indexOf(':'); const type = key.slice(0, i); const id = key.slice(i + 1)
  const r = record(type, id)
  if (!r) return null
  return { key, type, id, record: r, title: titleOf(type, r), sub: r.year || r.born || '', icon: TYPES[type].icon, to: TYPES[type].to(id) }
}
export const resolveAll = (keys = []) => keys.map(resolve).filter(Boolean)
/** Work that links back to a record, computed instead of stored twice. */
export const worksOf = {
  studio: (id) => [...FILMS.filter((f) => f.studios?.includes(id)).map((f) => 'film:' + f.id), ...SERIES.filter((s) => s.studios?.includes(id)).map((s) => 'series:' + s.id)],
  country: (id) => [...FILMS.filter((f) => f.countries.includes(id)).map((f) => 'film:' + f.id), ...SERIES.filter((s) => s.countries.includes(id)).map((s) => 'series:' + s.id)],
  technique: (id) => [...FILMS.filter((f) => f.techniques.includes(id)).map((f) => 'film:' + f.id), ...SERIES.filter((s) => s.techniques.includes(id)).map((s) => 'series:' + s.id)]
}
export const castOf = (key) => CHARACTERS.filter((c) => c.from === key).map((c) => 'character:' + c.id)
export const peopleOf = (key) => ANIMATORS.filter((a) => a.works.includes(key)).map((a) => 'animator:' + a.id)
export const isStopMotion = (r) => r.techniques?.some((t) => ['stopmotion', 'clay', 'puppet'].includes(t))
