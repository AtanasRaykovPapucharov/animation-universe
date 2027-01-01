<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { geoNaturalEarth1, geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import { useLocalized } from '@/composables/useLocalized'
import { COUNTRIES, CONTINENTS, PLACES } from '@/data/world'
import { FESTIVALS } from '@/data/world/festivals'
import { STUDIOS } from '@/data/studios'
import { ANIMATORS } from '@/data/animators'
import { TECHNIQUES } from '@/data/techniques'
import { useMapStore } from '@/stores/map'
import { worksOf, countryName, cityName } from '@/services/catalog'
import RefChips from '@/components/common/RefChips.vue'
import RecordCard from '@/components/common/RecordCard.vue'
const props = defineProps({ id: { type: String, default: '' } })
const { t, L } = useLocalized()
const router = useRouter()
const store = useMapStore()
const KINDS = { studio: '#e6bd6a', festival: '#ff8a70', museum: '#8fd0d6', school: '#b9a5f0', birth: '#f5eddc', place: '#9bd08f' }
const POINTS = [
  ...STUDIOS.map((s) => ({ key: 'studio:' + s.id, kind: 'studio', name: { bg: s.name, en: s.en || s.name }, ll: s.ll, country: s.country, year: s.year, tech: s.techniques, to: `/studios/${s.id}`, note: s.identity, city: s.city })),
  ...FESTIVALS.map((f) => ({ key: 'festival:' + f.id, kind: 'festival', name: { bg: f.bg, en: f.name }, ll: f.ll, country: f.country, year: f.year, tech: [], to: `/festivals/${f.id}`, note: f.history, city: f.city })),
  ...PLACES.map((p) => ({ key: 'place:' + p.id, kind: p.kind, name: p.name, ll: p.ll, country: p.country, year: 0, tech: [], url: p.site, note: p.note, city: p.city })),
  ...ANIMATORS.filter((a) => a.ll).map((a) => ({ key: 'animator:' + a.id, kind: 'birth', name: { bg: a.bg, en: a.name }, ll: a.ll, country: a.country, year: a.born, tech: a.techniques, to: `/animators/${a.id}`, note: a.bio, city: a.place }))
]
const VIEWS = { '': [[0, 15], 1], eu: [[17, 50], 4.6], na: [[-98, 42], 2.5], as: [[118, 34], 2.7], oc: [[140, -26], 3.4], sa: [[-60, -25], 2.4] }
const shapes = feature(world, world.objects.countries).features.filter((f) => f.id !== '010')
const byNum = Object.fromEntries(COUNTRIES.map((c) => [c.num, c]))
const W = 1000, H = 540
const center = ref([0, 15]), zoom = ref(1)
const proj = computed(() => {
  if (zoom.value <= 1.05) return geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'FeatureCollection', features: shapes })
  return geoMercator().center(center.value).scale(158 * zoom.value).translate([W / 2, H / 2]).clipExtent([[-20, -20], [W + 20, H + 20]])
})
const paths = computed(() => { const p = geoPath(proj.value); return shapes.map((f) => ({ id: f.id, d: p(f), c: byNum[f.id] })).filter((x) => x.d) })
const kinds = computed(() => (store.kinds.length ? store.kinds : Object.keys(KINDS)))
const PERIODS = [['', 0, 3000], ['1', 0, 1929], ['2', 1930, 1959], ['3', 1960, 1989], ['4', 1990, 3000]]
const shown = computed(() => {
  const [, a, z] = PERIODS.find((p) => p[0] === store.period) || PERIODS[0]
  return POINTS.filter((p) => kinds.value.includes(p.kind) && (!store.technique || p.tech.includes(store.technique)) && (!store.period || (p.year >= a && p.year <= z)) && (!store.continent || store.continent === COUNTRIES.find((c) => c.id === p.country)?.cont || (store.continent === 'sa' && p.country === 'ar') || (store.continent === 'eu' && ['ie', 'be', 'lv'].includes(p.country))))
})
/** Markers that would overlap become one numbered bubble. */
const dots = computed(() => {
  const out = [], R = small.value ? 46 : 19
  for (const p of shown.value) {
    const q = proj.value(p.ll); if (!q || q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) continue
    const near = out.find((o) => Math.hypot(o.x - q[0], o.y - q[1]) < R)
    if (near) { near.items.push(p); near.x += (q[0] - near.x) / near.items.length; near.y += (q[1] - near.y) / near.items.length } else out.push({ x: q[0], y: q[1], items: [p], key: p.key })
  }
  return out
})
const small = ref(typeof window !== 'undefined' && window.innerWidth < 640)
const sel = ref(null), group = ref([])
/** One place opens its card. A bubble zooms in, or lists its places when they share a city. */
const tapDot = (d) => {
  if (drag?.moved) return
  if (d.items.length === 1) { sel.value = d.items[0]; group.value = []; return }
  const lon = d.items.map((p) => p.ll[0]), lat = d.items.map((p) => p.ll[1])
  const wide = Math.max(Math.max(...lon) - Math.min(...lon), Math.max(...lat) - Math.min(...lat))
  if (wide < 1.2 || zoom.value > 12) { group.value = d.items; sel.value = null; return }
  center.value = [(Math.max(...lon) + Math.min(...lon)) / 2, (Math.max(...lat) + Math.min(...lat)) / 2]
  zoom.value = Math.min(40, Math.max(zoom.value * 1.8, 90 / wide))
}
const cur = computed(() => COUNTRIES.find((c) => c.id === props.id))
const go = (cont) => { store.continent = cont; [center.value, zoom.value] = VIEWS[cont]; sel.value = null; group.value = [] }
const openCountry = (c) => { if (c) router.push(`/map/${c.id}`) }
watch(() => props.id, (id) => { const c = COUNTRIES.find((x) => x.id === id); if (c) { store.open(id); center.value = c.ll; zoom.value = { us: 3, ca: 2.2, ru: 1.9, cn: 3, au: 3.6 }[id] || 7 } }, { immediate: true })
const toggleKind = (k) => { const s = new Set(kinds.value); if (s.size === 6) { store.kinds = [k]; return } s.has(k) ? s.delete(k) : s.add(k); store.kinds = s.size === 6 || !s.size ? [] : [...s] }
const zoomBy = (k) => { zoom.value = Math.min(40, Math.max(1, zoom.value * k)); if (zoom.value > 1.05 && zoom.value * (1 / k) <= 1.05) center.value = [15, 40] }
// drag to pan
const svg = ref(null); let drag = null
const down = (e) => { if (zoom.value > 1.05) drag = { x: e.clientX, y: e.clientY, c: [...center.value], moved: false } }
const move = (e) => { if (!drag) return; const k = 360 / (158 * zoom.value * 2 * Math.PI) * (W / svg.value.getBoundingClientRect().width); if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true; if (drag.moved) center.value = [drag.c[0] - (e.clientX - drag.x) * k, Math.max(-60, Math.min(75, drag.c[1] + (e.clientY - drag.y) * k * 0.75))] }
const up = () => { setTimeout(() => { drag = null }) }
onMounted(() => { window.addEventListener('pointermove', move); window.addEventListener('pointerup', up) })
onBeforeUnmount(() => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) })
const clickC = (c) => { if (!drag?.moved) openCountry(c) }
const labels = computed(() => COUNTRIES.map((c) => ({ c, p: proj.value(c.id === 'ca' ? [-100, 60] : c.ll) })).filter((x) => x.p && x.p[0] > 20 && x.p[0] < W - 20 && x.p[1] > 10 && x.p[1] < H - 6 && (zoom.value >= 4 || !['cz', 'sk', 'hr', 'rs', 'bg', 'pl', 'de', 'fr', 'gb'].includes(x.c.id) && zoom.value < 4)))
const local = (kind) => POINTS.filter((p) => p.country === cur.value.id && kind.includes(p.kind))
</script>

<template>
  <div>
    <section class="map">
      <div class="wrap top"><h1>{{ t('map.title') }}</h1><p class="read q-mt-sm">{{ t('map.lead') }}</p>
        <div class="row-wrap" role="group" :aria-label="t('map.continent')"><button type="button" class="chip" :aria-pressed="!store.continent" @click="go('')">{{ t('map.world') }}</button><button v-for="(n, k) in CONTINENTS" :key="k" type="button" class="chip" :aria-pressed="store.continent === k" @click="go(k)">{{ L(n) }}</button></div>
        <div class="row-wrap q-mt-sm" role="group" :aria-label="t('map.kinds')"><button v-for="(col, k) in KINDS" :key="k" type="button" class="chip" :aria-pressed="kinds.includes(k)" :class="{ dim: !kinds.includes(k) }" @click="toggleKind(k)"><i :style="{ background: col }" />{{ t(`map.${k}`) }}</button></div>
      </div>
      <div class="box">
        <svg ref="svg" :viewBox="`0 0 ${W} ${H}`" role="group" :aria-label="t('map.title')" :class="{ grab: zoom > 1.05 }" @pointerdown="down">
          <path v-for="p in paths" :key="p.id" :d="p.d" :class="{ has: p.c, on: p.c && p.c.id === id, seen: p.c && store.visited.includes(p.c.id) }" @click="clickC(p.c)"><title v-if="p.c">{{ L(p.c.name) }}</title></path>
          <text v-for="l in labels" :key="l.c.id" :x="l.p[0]" :y="l.p[1] + 20" class="lb">{{ L(l.c.name) }}</text>
          <g v-for="d in dots" :key="d.key" class="dot" tabindex="0" role="button" :aria-label="d.items.length > 1 ? t('map.cluster', { n: d.items.length }) : L(d.items[0].name)" @click.stop="tapDot(d)" @keydown.enter="tapDot(d)"><title>{{ d.items.length > 1 ? t('map.cluster', { n: d.items.length }) : L(d.items[0].name) }}</title><circle :cx="d.x" :cy="d.y" :r="(d.items.length > 1 ? 11 + Math.min(7, d.items.length / 4) : sel?.key === d.key ? 10 : 7) * (small ? 2 : 1)" :fill="d.items.length > 1 ? '#f5eddc' : KINDS[d.items[0].kind]" /><text v-if="d.items.length > 1" :x="d.x" :y="d.y" dy=".35em" :font-size="small ? 25 : 13">{{ d.items.length }}</text></g>
        </svg>
        <div class="zm"><q-btn round unelevated icon="add" :aria-label="t('map.in')" @click="zoomBy(1.6)" /><q-btn round unelevated icon="remove" :aria-label="t('map.out')" @click="zoomBy(1 / 1.6)" /></div>
        <div v-if="group.length" class="pop" aria-live="polite"><q-btn flat round dense icon="close" class="x" :aria-label="t('common.close')" @click="group = []" /><h3>{{ L(cityName(group[0].city)) }}</h3><div class="row-wrap q-mt-md"><button v-for="p in group" :key="p.key" type="button" class="chip" @click="sel = p; group = []"><i :style="{ background: KINDS[p.kind] }" />{{ L(p.name) }}</button></div></div>
        <div v-if="sel" class="pop" aria-live="polite"><q-btn flat round dense icon="close" class="x" :aria-label="t('common.close')" @click="sel = null" /><h3>{{ L(sel.name) }}</h3><p class="muted small">{{ t(`map.${sel.kind}`) }}, {{ L(cityName(sel.city)) }}<template v-if="sel.year">, {{ sel.year }}</template></p><p>{{ L(sel.note) }}</p><div class="row-wrap"><router-link v-if="sel.to" class="chip" :to="sel.to">{{ t('map.open') }}</router-link><a v-if="sel.url" class="chip" :href="sel.url" target="_blank" rel="noopener">{{ t('source.official') }}</a><router-link v-if="COUNTRIES.some((c) => c.id === sel.country)" class="chip" :to="`/map/${sel.country}`">{{ L(countryName(sel.country)) }}</router-link></div></div>
      </div>
      <div class="wrap filt"><q-select v-model="store.period" outlined dense emit-value map-options :label="t('map.period')" :options="PERIODS.map(([v, a, z]) => ({ value: v, label: v ? (a ? (z < 3000 ? `${a}–${z}` : t('map.after', { y: a })) : t('map.before', { y: 1930 })) : t('filter.any') }))" /><q-select v-model="store.technique" outlined dense emit-value map-options :label="t('facet.technique')" :options="[{ value: '', label: t('filter.any') }, ...TECHNIQUES.map((x) => ({ value: x.id, label: L(x.name) }))]" /><p class="q-mb-none">{{ t('map.count', { n: dots.reduce((a, d) => a + d.items.length, 0) }) }}</p></div>
    </section>

    <section class="wrap section">
      <template v-if="cur">
        <div class="spread"><h2 class="cn">{{ L(cur.name) }}</h2><q-btn no-caps flat class="btn-line" :label="t('map.back')" @click="go(''); router.push('/map')" /></div>
        <div class="cols"><div><p class="read">{{ L(cur.history) }}</p><p><b>{{ t('map.tradition') }}</b> {{ L(cur.tradition) }}</p></div>
          <ol class="plain-list ms"><li v-for="[y, n] in cur.milestones" :key="y + L(n)"><b>{{ y }}</b><span>{{ L(n) }}</span></li></ol></div>
        <template v-for="[k, kd] in [['studio', ['studio']], ['festival', ['festival']], ['birthList', ['birth']]]" :key="k"><div v-if="local(kd).length" class="q-mt-lg"><h3 class="q-mb-sm">{{ t(`map.${k}`) }}</h3><ref-chips :refs="local(kd).map((p) => p.key)" /></div></template>
        <div class="cols q-mt-lg"><div v-if="cur.museums.length"><h3>{{ t('map.museum') }}</h3><ul><li v-for="m in cur.museums" :key="m">{{ m }}</li></ul></div><div><h3>{{ t('map.school') }}</h3><ul><li v-for="m in cur.schools" :key="m">{{ m }}</li></ul></div></div>
        <h3 class="q-mt-lg q-mb-md">{{ t('map.films') }}</h3>
        <div v-if="worksOf.country(cur.id).length" class="grid" style="--min:150px"><record-card v-for="k in worksOf.country(cur.id).slice(0, 18)" :key="k" :ref-key="k" /></div><p v-else class="muted">{{ t('map.noFilms') }}</p>
      </template>
      <template v-else><h2>{{ t('map.choose') }}</h2><div class="row-wrap q-mt-lg"><router-link v-for="c in COUNTRIES" :key="c.id" class="chip" :class="{ on: store.visited.includes(c.id) }" :to="`/map/${c.id}`">{{ L(c.name) }}</router-link></div></template>
    </section>
  </div>
</template>

<style scoped>
.map{background:#14163a;color:#f5eddc;--ink:#f5eddc;--ink-2:#c3bfdc;--line:rgba(245,237,220,.3);--accent:#f5eddc;--accent-ink:#14163a;--panel:#20225a;padding-bottom:24px}
.top{padding-top:clamp(28px,5vw,56px);padding-bottom:10px}
.chip i{width:12px;height:12px;border-radius:50%;border:1px solid #14163a}.dim{opacity:.55}
.box{position:relative;max-width:1400px;margin:0 auto}
svg{display:block;width:100%;height:auto;touch-action:pan-y;min-height:300px}.grab{cursor:grab;touch-action:none}
path{fill:#232660;stroke:#14163a;stroke-width:.7}
.has{fill:#4a2f80;cursor:pointer}.has:hover{fill:#6b4aa8}.seen{fill:#5f45a0}.on{fill:#f2755c!important}
.lb{fill:#f5eddc;font:600 13px var(--font-ui);text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#14163a;stroke-width:3px}
.dot{cursor:pointer}.dot circle{stroke:#14163a;stroke-width:2}.dot:hover circle{stroke:#f2755c;stroke-width:3}.dot text{fill:#14163a;font-family:var(--font-ui);font-weight:700;text-anchor:middle;pointer-events:none}
.zm{position:absolute;right:16px;top:12px;display:grid;gap:8px}.zm .q-btn{background:#f5eddc;color:#14163a}
.pop{max-height:calc(100% - 32px);overflow:auto;position:absolute;left:16px;bottom:16px;width:min(360px,calc(100% - 32px));background:#f5eddc;color:#14163a;border-radius:var(--r);padding:18px;--ink:#14163a;--ink-2:#55527a;--line:rgba(20,22,58,.35);--accent:#4a2f80}
.pop .x{position:absolute;right:6px;top:6px}.pop h3{padding-right:28px}.pop p{margin:6px 0 10px}
.filt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:center;margin-top:14px}
.cn{font-size:clamp(2rem,5vw,3.4rem)}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px 56px;margin-top:20px}
.ms li{display:grid;grid-template-columns:64px 1fr;padding:6px 0;border-bottom:1px solid var(--line)}.ms b{font-family:var(--font-display);font-weight:400;color:var(--accent)}
@media(max-width:640px){.zm{position:static;display:flex;justify-content:flex-end;padding:8px 16px}.pop{position:static;width:auto;margin:12px 16px}svg{min-height:0}.lb{display:none}}
</style>
