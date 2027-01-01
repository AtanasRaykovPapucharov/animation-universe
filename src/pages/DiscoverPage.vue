<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { FILMS } from '@/data/films'
import { CHARACTERS } from '@/data/characters'
import { STUDIOS } from '@/data/studios'
import { ANIMATORS } from '@/data/animators'
import { TRIVIA, LOST, BACKSTAGE, DIRECTORS_DESK, ARCHIVE_LINKS } from '@/data/discover'
import { pickOfDay } from '@/services/daily'
import { resolve, titleOf } from '@/services/catalog'
import { trailer, archiveOrg } from '@/services/links'
import { ERAS } from '@/engine/styles'
import { DEMOS } from '@/engine/principles'
import { drawHero, HERO_FRAMES } from '@/engine/scene'
import { boing, thud, slide, steps } from '@/services/audio'
import { useAchievementStore } from '@/stores/achievement'
import { useStoryboardStore } from '@/stores/storyboard'
import { useCharacterDesignStore } from '@/stores/characterDesign'
import { load } from '@/services/storage'
import { ratioOf } from '@/data/storyboardTemplates'
import AnimStage from '@/components/animation/AnimStage.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import RefChips from '@/components/common/RefChips.vue'
import PanelThumb from '@/components/storyboard/PanelThumb.vue'
import FigureView from '@/components/characters/FigureView.vue'
const props = defineProps({ tab: { type: String, default: '' } })
const { t, L } = useLocalized()
const router = useRouter()
const a = useAchievementStore(), sb = useStoryboardStore(), cd = useCharacterDesignStore()
/** The twenty features. `to` = lives in another module. */
const ITEMS = [
  ['film', 'movie'], ['animator', 'draw'], ['character', 'face'], ['studio', 'apartment'], ['frames', 'filter_frames'], ['timeline', 'history_edu', '/history'], ['world', 'public', '/map'], ['backstage', 'theater_comedy'], ['lost', 'search_off'], ['trivia', 'lightbulb'],
  ['boardtask', 'view_carousel', '/storyboard'], ['chartask', 'palette', '/character-design'], ['glossary', 'sort_by_alpha', '/encyclopedia/glossary'], ['styles', 'style'], ['sound', 'music_note'], ['machine', 'schedule'], ['cinema', 'theaters'], ['desk', 'gavel'], ['archive', 'inventory_2'], ['portfolio', 'folder_special']
]
const cur = computed(() => (ITEMS.some((x) => x[0] === props.tab && !x[2]) ? props.tab : ''))
watch(cur, (c) => { if (c) a.record('feature', c, 4) }, { immediate: true })
const daily = { film: 'film:' + pickOfDay(FILMS).id, animator: 'animator:' + pickOfDay(ANIMATORS, 3).id, character: 'character:' + pickOfDay(CHARACTERS, 5).id, studio: 'studio:' + pickOfDay(STUDIOS, 2).id }
const day = computed(() => resolve(daily[cur.value] || daily.film))
const dayText = computed(() => { const r = day.value.record; return L(r.synopsis || r.bio || r.trait || r.history) })
const dayFact = computed(() => { const r = day.value.record; return L(r.fact || r.idea || r.design || r.identity) })
// frame by frame
const fr = ref(28)
const phase = (f) => { if (f < 52 || f >= 88) { const p = ((f < 52 ? f : f - 88 + 5) % 13) / 13; return p < 0.12 || p > 0.88 ? 'contact' : p < 0.35 ? 'down' : p < 0.6 ? 'passing' : 'up' } const k = (f - 52) / 36; return k < 0.24 ? 'anticipation' : k < 0.34 ? 'stretch' : k < 0.62 ? 'apex' : k < 0.72 ? 'fall' : k < 0.8 ? 'squash' : 'settle' }
const rows = computed(() => Array.from({ length: 9 }, (_, i) => (fr.value - 4 + i + HERO_FRAMES) % HERO_FRAMES))
const hero = (c, w, h, f) => drawHero(c, w, h, f, { onion: true, place: 0.5 })
// trivia
const tr = ref(Math.floor(Math.random() * TRIVIA.length))
// sound
const snd = ref('boing'), late = ref(0), on = ref(false)
const SND = { boing, thud, steps: () => steps(1, 0.1), slide: () => slide(true) }
const beat = 24
const bounce = (c, w, h, f) => DEMOS.squash.draw(c, w, h, f % beat, { amount: 1, beat })
const tick = (f) => { if (on.value && f % beat === ((late.value % beat) + beat) % beat) SND[snd.value]() }
// time machine
const e1 = ref(1), e2 = ref(6), cut = ref(50)
const mix = computed(() => { const A = ERAS[e1.value], B = ERAS[e2.value], k = cut.value / 100; return (c, w, h, f) => { A.draw(c, w, h, f); c.save(); c.beginPath(); c.rect(w * k, 0, w, h); c.clip(); c.globalAlpha = 1; B.draw(c, w, h, f); c.restore(); c.fillStyle = '#f5eddc'; c.fillRect(w * k - 1.5, 0, 3, h) } })
// short film cinema
const shorts = FILMS.filter((f) => f.kind === 'short')
const mood = ref('')
const MOODS = { laugh: ['comedy'], think: ['satire', 'experimental', 'surreal'], feel: ['drama', 'romance', 'fantasy'] }
const bill = computed(() => shorts.filter((f) => !mood.value || f.genres.some((g) => MOODS[mood.value].includes(g))))
// director's desk
const choice = ref({})
const decide = (i, v) => { choice.value = { ...choice.value, [i]: v }; a.record('desk', DIRECTORS_DESK[i].ref, 5) }
const mine24 = load('frame24')
const back = () => router.push('/discover')
</script>

<template>
  <div class="wrap section">
    <template v-if="!cur">
      <h1>{{ t('discover.title') }}</h1><p class="read q-mt-md">{{ t('discover.lead') }}</p>
      <div class="idx"><router-link v-for="[k, ic, to] in ITEMS" :key="k" :to="to || `/discover/${k}`"><q-icon :name="ic" size="28px" /><b>{{ t(`discover.${k}`) }}</b><span>{{ daily[k] ? L(resolve(daily[k]).title) : t(`discover.${k}Hint`) }}</span></router-link></div>
    </template>
    <template v-else>
      <p><button type="button" class="linkish" @click="back">{{ t('discover.all') }}</button></p>
      <h1>{{ t(`discover.${cur}`) }}</h1>

      <div v-if="daily[cur]" class="day"><record-card :ref-key="day.key" /><div><h2>{{ L(day.title) }}</h2><p class="read q-mt-md">{{ dayText }}</p><p class="fact">{{ dayFact }}</p><q-btn no-caps unelevated class="btn-main" :to="day.to" :label="t('discover.open')" /><p class="muted q-mt-md">{{ t('discover.tomorrow') }}</p></div></div>

      <div v-else-if="cur === 'frames'" class="two"><div><p class="read">{{ t('discover.framesText') }}</p><anim-stage :draw="hero" :frames="HERO_FRAMES" controls stepping :autoplay="false" ratio="16 / 10" @frame="(f) => { fr = f }" /></div><div><h3>{{ t('discover.xsheet') }}</h3><table><thead><tr><th>{{ t('discover.fr') }}</th><th>{{ t('discover.drawing') }}</th><th>{{ t('discover.action') }}</th></tr></thead><tbody><tr v-for="f in rows" :key="f" :class="{ on: f === fr }"><td>{{ f + 1 }}</td><td>{{ Math.floor(f / 2) + 1 }}</td><td>{{ t(`phase.${phase(f)}`) }}</td></tr></tbody></table><p class="q-mt-md"><b>{{ t(`phase.${phase(fr)}`) }}.</b> {{ t(`phaseText.${phase(fr)}`) }}</p></div></div>

      <div v-else-if="cur === 'backstage'" class="arts"><article v-for="x in BACKSTAGE" :key="x.ref"><h2>{{ L(x.title) }}</h2><p class="read q-mt-sm">{{ L(x.text) }}</p><ref-chips :refs="[x.ref]" /></article></div>
      <div v-else-if="cur === 'lost'" class="arts"><p class="read">{{ t('discover.lostText') }}</p><article v-for="x in LOST" :key="x.title"><h2>{{ x.title }}</h2><p class="st">{{ x.year }}, {{ L(x.state) }}</p><p class="read">{{ L(x.text) }}</p><ref-chips v-if="x.ref" :refs="[x.ref]" /><a v-else class="chip" :href="archiveOrg(x.title)" target="_blank" rel="noopener">Internet Archive</a></article></div>

      <section v-else-if="cur === 'trivia'" class="tv"><p :key="tr" aria-live="polite">{{ L(TRIVIA[tr].text) }}</p><div class="row-wrap"><q-btn no-caps unelevated class="btn-main" icon="lightbulb" :label="t('discover.nextFact')" @click="tr = (tr + 1) % TRIVIA.length" /><ref-chips :refs="[TRIVIA[tr].ref]" /></div></section>

      <div v-else-if="cur === 'styles'"><p class="read q-mt-md">{{ t('discover.stylesText') }}</p><div class="grid" style="--min:280px"><figure v-for="e in ERAS" :key="e.id"><anim-stage :draw="e.draw" ratio="4 / 3" /><figcaption><b>{{ t(`era.${e.id}`) }}</b><span>{{ t(`eraText.${e.id}`) }}</span></figcaption></figure></div><p class="small muted q-mt-md">{{ t('common.original') }}</p></div>

      <div v-else-if="cur === 'sound'" class="two"><div><anim-stage :draw="bounce" :frames="beat * 4" ratio="4 / 3" @frame="tick" /></div><div><p class="read">{{ t('discover.soundText') }}</p><q-btn no-caps unelevated class="btn-main" :icon="on ? 'volume_up' : 'volume_off'" :label="t(on ? 'discover.soundOff' : 'discover.soundOn')" @click="on = !on; on && SND[snd]()" /><p class="lb">{{ t('discover.soundKind') }}</p><div class="row-wrap"><button v-for="(x, k) in SND" :key="k" type="button" class="chip" :aria-pressed="snd === k" @click="snd = k; x()">{{ t(`sound.${k}`) }}</button></div><p class="lb">{{ t('discover.soundLate', { n: late }) }}</p><q-slider v-model="late" :min="-8" :max="12" snap color="deep-orange-4" :aria-label="t('discover.soundLate', { n: late })" /><p>{{ t(Math.abs(late) < 2 ? 'discover.sync0' : late < 0 ? 'discover.syncEarly' : late < 5 ? 'discover.sync1' : 'discover.sync2') }}</p></div></div>

      <div v-else-if="cur === 'machine'"><p class="read q-mt-md">{{ t('discover.machineText') }}</p><anim-stage :draw="mix" controls ratio="16 / 8" /><q-slider v-model="cut" class="q-mt-md" color="deep-orange-4" :aria-label="t('discover.wipe')" /><div class="two nog"><div><p class="lb">{{ t('discover.left') }}</p><div class="row-wrap"><button v-for="(e, i) in ERAS" :key="e.id" type="button" class="chip" :aria-pressed="e1 === i" @click="e1 = i">{{ e.year }}</button></div><p class="q-mt-sm"><b>{{ t(`era.${ERAS[e1].id}`) }}.</b> {{ t(`eraText.${ERAS[e1].id}`) }}</p></div><div><p class="lb">{{ t('discover.right') }}</p><div class="row-wrap"><button v-for="(e, i) in ERAS" :key="e.id" type="button" class="chip" :aria-pressed="e2 === i" @click="e2 = i">{{ e.year }}</button></div><p class="q-mt-sm"><b>{{ t(`era.${ERAS[e2].id}`) }}.</b> {{ t(`eraText.${ERAS[e2].id}`) }}</p></div></div></div>

      <div v-else-if="cur === 'cinema'"><p class="read q-mt-md">{{ t('discover.cinemaText') }}</p><div class="row-wrap"><button v-for="k in ['', 'laugh', 'think', 'feel']" :key="k" type="button" class="chip" :aria-pressed="mood === k" @click="mood = k">{{ t(`mood.${k || 'all'}`) }}</button></div><ul class="plain-list bill"><li v-for="f in bill" :key="f.id"><b>{{ f.year }}</b><div><router-link :to="`/films/${f.id}`">{{ L(titleOf('film', f)) }}</router-link><span>{{ L(f.synopsis) }}</span></div><a class="chip" :href="f.links?.find(([n]) => /NFB|Archive/.test(n))?.[1] || trailer(f.en, f.year)" target="_blank" rel="noopener"><q-icon name="play_circle" />{{ f.links?.some(([n]) => /NFB/.test(n)) ? 'NFB' : t('discover.find') }}</a></li></ul></div>

      <div v-else-if="cur === 'desk'" class="arts"><p class="read">{{ t('discover.deskText') }}</p><article v-for="(x, i) in DIRECTORS_DESK" :key="x.ref"><h2>{{ L(x.ask) }}</h2><div class="row-wrap q-my-md"><button v-for="(o, n) in [x.a, x.c]" :key="n" type="button" class="chip" :aria-pressed="choice[i] === n" @click="decide(i, n)">{{ L(o) }}</button></div><template v-if="choice[i] !== undefined"><p class="read"><b>{{ t(choice[i] === x.real ? 'discover.same' : 'discover.other') }}</b> {{ L(x.text) }}</p><ref-chips :refs="[x.ref]" /></template></article></div>

      <div v-else-if="cur === 'archive'"><p class="read q-mt-md">{{ t('discover.archiveText') }}</p><ul class="plain-list arl"><li v-for="x in ARCHIVE_LINKS" :key="x.url"><a :href="x.url" target="_blank" rel="noopener">{{ x.name }}</a><span>{{ L(x.text) }}</span></li></ul></div>

      <div v-else><p class="read q-mt-md">{{ t('discover.portfolioText') }}</p>
        <template v-if="sb.projects.length || cd.saved.length || mine24"><h2>{{ t('discover.portBoards') }}</h2><div class="grid q-my-lg" style="--min:240px"><router-link v-for="p in sb.projects" :key="p.id" class="tile" to="/storyboard" @click="sb.currentId = p.id"><panel-thumb :panel="p.scenes[0]?.panels[0]" :ratio="ratioOf(p.ratio)" /><b>{{ p.title }}</b></router-link><figure v-if="mine24"><img :src="mine24" :alt="t('book.yourFrame')"><figcaption><b>{{ t('book.yourFrame') }}</b></figcaption></figure></div><h2>{{ t('discover.portChars') }}</h2><div class="grid q-mt-lg" style="--min:170px"><router-link v-for="c in cd.saved" :key="c.id" class="tile cr" to="/character-design" @click="cd.open(c.id)"><figure-view :design="c" /><b>{{ c.name }}</b></router-link></div></template>
        <div v-else class="panel"><h3>{{ t('discover.portEmpty') }}</h3><div class="row-wrap q-mt-md"><q-btn no-caps unelevated class="btn-main" to="/storyboard" :label="t('nav.storyboard')" /><q-btn no-caps flat class="btn-line" to="/character-design" :label="t('nav.design')" /></div></div></div>
    </template>
  </div>
</template>

<style scoped>
.idx{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:0 32px;margin-top:36px}
.idx a{color:var(--ink);text-decoration:none;border-top:1px solid var(--line);padding:18px 0 22px;display:grid;grid-template-columns:44px 1fr;column-gap:8px;align-content:start}.idx .q-icon{grid-row:1/3;color:var(--accent)}.idx b{font-family:var(--font-display);font-weight:400;font-size:1.3rem;line-height:1.15}.idx span{color:var(--ink-2);margin-top:4px;line-height:1.35}.idx a:hover b{text-decoration:underline;text-underline-offset:4px}
.day{display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:clamp(20px,5vw,64px);margin-top:28px}
.two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(20px,4vw,52px);margin-top:24px;align-items:start}.nog{grid-template-columns:repeat(2,minmax(0,1fr))}
table{border-collapse:collapse;width:100%;margin-top:12px;background:var(--sheet);color:var(--sheet-ink)}th,td{border:1px solid rgba(74,47,128,.35);padding:7px 10px;text-align:start;font-variant-numeric:tabular-nums}.on td{background:#f2755c;color:#14163a;font-weight:700}
.arts{margin-top:20px;max-width:820px}.arts article{border-top:1px solid var(--line);padding:26px 0}.st{color:var(--accent);font-weight:600;margin:6px 0}
.tv{background:#e6bd6a;color:#14163a;--accent:#14163a;--accent-ink:#f5eddc;--ink:#14163a;--line:rgba(20,22,58,.4);padding:clamp(28px,7vw,90px);margin-top:24px;border-radius:var(--r)}.tv p{font-family:var(--font-display);font-size:clamp(1.5rem,3.6vw,2.7rem);line-height:1.18;min-height:4.8em;max-width:24em}
figure{margin:0}figcaption{margin-top:10px}figcaption b{display:block;font-family:var(--font-display);font-weight:400;font-size:1.2rem}figure img{width:100%;border-radius:var(--r);display:block}
.lb{font-weight:600;margin:20px 0 8px}
.bill li{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}.bill b{font-family:var(--font-display);font-weight:400;color:var(--accent)}.bill span{display:block;color:var(--ink-2)}.bill div a{font-size:1.12rem}
.arl li{padding:14px 0;border-bottom:1px solid var(--line)}.arl span{display:block;color:var(--ink-2)}.cr :deep(svg){background:#fffdf7;border-radius:var(--r);height:210px;margin-bottom:8px}
@media(max-width:800px){.day,.two,.nog{grid-template-columns:minmax(0,1fr)}.day :deep(.card){max-width:260px}}
@media(max-width:560px){.bill li{grid-template-columns:54px minmax(0,1fr)}.bill li>.chip{grid-column:2;justify-self:start}}
</style>
