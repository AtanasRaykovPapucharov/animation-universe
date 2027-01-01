/** Checks the content: unique ids, working references, both languages present, translation keys in sync. Run: npm run check:data */
import { build } from 'esbuild'
import { readFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
const out = join(process.cwd(), 'node_modules/.check.mjs')
await build({ stdin: { resolveDir: process.cwd(), contents: `
export * as cat from '@/services/catalog'; export { FILMS } from '@/data/films'; export { SERIES } from '@/data/series'; export { CHARACTERS } from '@/data/characters'; export { STUDIOS } from '@/data/studios'; export { ANIMATORS } from '@/data/animators'; export { TECHNIQUES } from '@/data/techniques'; export { HISTORY } from '@/data/history'; export { LESSONS } from '@/data/academy'; export { PRINCIPLES } from '@/data/encyclopedia/principles'; export { ARTICLES, GLOSSARY } from '@/data/encyclopedia/articles'; export { COUNTRIES, PLACES } from '@/data/world'; export { FESTIVALS, OSCARS } from '@/data/world/festivals'; export { GALLERIES } from '@/data/museum'; export * as disc from '@/data/discover'; export { QUESTIONS } from '@/data/quizzes'; export { CHAPTERS, START } from '@/data/chapters'; export * as meta from '@/data/chapters/meta'; export { ACHIEVEMENTS } from '@/data/achievements'; export { TEMPLATES } from '@/data/storyboardTemplates'; export { buildRound } from '@/services/quizEngine'; export { SETS } from '@/engine/sets'; export { SAMPLES, ERAS } from '@/engine/styles'; export { DEMOS } from '@/engine/principles'; export { default as bg } from '@/i18n/bg'; export { default as en } from '@/i18n/en'` }, alias: { '@': join(process.cwd(), 'src') }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' })
const m = await import(pathToFileURL(out)); rmSync(out)
const bad = []; const say = (...x) => bad.push(x.join(' '))
const lists = { film: m.FILMS, series: m.SERIES, character: m.CHARACTERS, studio: m.STUDIOS, animator: m.ANIMATORS, technique: m.TECHNIQUES, principle: m.PRINCIPLES, article: m.ARTICLES, lesson: m.LESSONS, country: m.COUNTRIES, festival: m.FESTIVALS, history: m.HISTORY }
const ok = (k, where) => { if (k && !m.cat.resolve(k)) say('broken reference', k, 'in', where) }
for (const [t, l] of Object.entries(lists)) { const s = new Set(); for (const r of l) { if (s.has(r.id)) say('duplicate', t, r.id); s.add(r.id) } }
const walk = (v, p) => { if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`)); else if (v && typeof v === 'object') { if ('bg' in v || 'en' in v) { if (typeof v.bg === 'string' && !v.bg) say('empty bg', p); if (!('name' in v) && !('original' in v) && (!v.bg || !v.en)) say('missing language', p) } for (const [k, x] of Object.entries(v)) walk(x, `${p}.${k}`) } }
for (const [t, l] of Object.entries(lists)) l.forEach((r) => walk(r, `${t}:${r.id}`))
walk(m.CHAPTERS, 'story'); walk(m.QUESTIONS, 'quiz'); walk(m.GALLERIES, 'museum'); walk(m.disc.TRIVIA, 'trivia'); walk(m.GLOSSARY, 'glossary')
for (const f of [...m.FILMS, ...m.SERIES]) { f.studios?.forEach((s) => ok('studio:' + s, f.id)); f.techniques.forEach((s) => ok('technique:' + s, f.id)); f.countries.forEach((c) => { if (m.cat.countryName(c) === c) say('unknown country', c, f.id) }); f.genres.forEach((g) => { if (!m.bg.genre[g]) say('genre', g, f.id) }); (f.related || []).forEach((x) => ok('film:' + x, f.id)) }
for (const c of m.CHARACTERS) { if (c.from) ok(c.from, c.id); if (c.studio) ok('studio:' + c.studio, c.id); c.roles.forEach((r) => { if (!m.bg.role[r]) say('role', r) }) }
for (const s of m.STUDIOS) { s.related?.forEach((x) => ok('studio:' + x, s.id)); s.techniques.forEach((x) => ok('technique:' + x, s.id)) }
for (const a of m.ANIMATORS) { a.works.forEach((x) => ok(x, a.id)); a.studios.forEach((x) => ok('studio:' + x, a.id)); a.techniques.forEach((x) => ok('technique:' + x, a.id)) }
for (const t of m.TECHNIQUES) { t.films.forEach((x) => ok('film:' + x, t.id)); t.people.forEach((x) => ok('animator:' + x, t.id)); t.related.forEach((x) => ok('technique:' + x, t.id)); if (!m.SAMPLES[t.sample]) say('sample', t.sample) }
for (const h of m.HISTORY) { h.refs.forEach((x) => ok(x, h.id)); if (h.sample !== 'disc' && !m.SAMPLES[h.sample] && !m.ERAS.some((e) => e.id === h.sample)) say('sample', h.sample, h.id) }
for (const l of m.LESSONS) { l.refs.forEach((x) => ok(x, l.id)); if (l.demo && !m.DEMOS[l.demo]) say('demo', l.demo); if (!l.q.options[l.q.answer]) say('answer', l.id) }
for (const p of m.PRINCIPLES) { ok('film:' + p.film, p.id); if (!m.DEMOS[p.id]) say('no demo', p.id) }
for (const f of m.FESTIVALS) f.winners.forEach((x) => ok(x, f.id)); m.OSCARS.forEach((o) => o.ref && ok('film:' + o.ref, 'oscars'))
for (const g of m.GALLERIES) g.refs.forEach((x) => ok(x, g.id)); for (const q of m.QUESTIONS) { ok(q.ref, q.ask.en); if (q.options.length < 3) say('options', q.ask.en) }
for (const k of ['TRIVIA', 'LOST', 'BACKSTAGE', 'DIRECTORS_DESK']) m.disc[k].forEach((x) => ok(x.ref, k))
// story graph
const scenes = m.CHAPTERS.flatMap((c) => c.scenes), by = Object.fromEntries(scenes.map((s) => [s.id, s])), seen = new Set(), q = [m.START], clues = new Set(), sk = new Set()
while (q.length) { const s = by[q.pop()]; if (!s || seen.has(s.id)) continue; seen.add(s.id); if (!m.SETS[s.set]) say('set', s.set); ok(s.fact?.ref, s.id); for (const fx of [s.fx, ...(s.choices || []).map((c) => c.fx)]) { if (fx?.clue) clues.add(fx.clue); if (fx?.sketch) sk.add(fx.sketch) } if (!s.ending && !s.choices) say('dead end', s.id); (s.choices || []).forEach((c) => { if (!by[c.to]) say('no scene', c.to); q.push(c.to) }) }
scenes.forEach((s) => { if (!seen.has(s.id)) say('unreachable', s.id) })
for (const c of Object.keys(m.meta.CLUES)) if (!clues.has(c)) say('clue never given', c); for (const c of clues) if (!m.meta.CLUES[c]) say('unknown clue', c)
for (const s of m.meta.SKETCHES) if (!sk.has(s.id)) say('sketch never given', s.id)
for (let i = 0; i < 200; i++) for (const c of ['mix', 'films', 'characters', 'studios', 'technical', 'storyboard', 'design']) { const r = m.buildRound(c); if (r.length < 5) say('short round', c, r.length); r.forEach((x) => { if (!x.sequence && x.options.filter((o) => o.right).length !== 1) say('round', c) }) }
// translations
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`])), B = new Set(flat(m.bg)), E = new Set(flat(m.en))
B.forEach((k) => E.has(k) || say('no en', k)); E.forEach((k) => B.has(k) || say('no bg', k))
const files = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]))
for (const f of files('src').filter((x) => /\.(vue|js)$/.test(x) && !x.includes('data'))) { const s = readFileSync(f, 'utf8'); for (const x of s.matchAll(/(?<![\w.])t\(([^()]*?)['"]([a-z]\w*\.[\w.]+)['"]/g)) if (!B.has(x[2])) say('missing key', x[2], f); for (const x of s.matchAll(/[?:] '([a-z]+\.[a-zA-Z0-9]+)'/g)) if (m.bg[x[1].split('.')[0]] && !B.has(x[1])) say('missing key', x[1], f) }
console.log(Object.entries(lists).map(([k, l]) => `${k} ${l.length}`).join(', '), `| scenes ${scenes.length}, glossary ${m.GLOSSARY.length}, questions ${m.QUESTIONS.length}, keys ${B.size}`)
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1) } console.log('OK')
