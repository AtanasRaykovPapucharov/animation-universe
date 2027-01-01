<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
import { useCollectionStore } from '@/stores/collection'
import { useAchievementStore } from '@/stores/achievement'
import { resolve, TYPES, countryName, record } from '@/services/catalog'
import RecordCard from '@/components/common/RecordCard.vue'
const props = defineProps({ tab: { type: String, default: 'library' } })
const { t, L, locale } = useLocalized()
const $q = useQuasar()
const router = useRouter()
const lib = useCollectionStore(), prog = useAchievementStore()
const tab = computed({ get: () => props.tab || 'library', set: (v) => router.push(`/collection/${v}`) })
const type = ref(''), only = ref(''), sort = ref('at')
const items = computed(() => lib.saved.map((x) => ({ ...x, r: resolve(x.key) })).filter((x) => x.r))
const list = computed(() => items.value.filter((x) => (!type.value || x.type === type.value) && (!only.value || (only.value === 'fav' ? x.fav : only.value === 'note' ? x.note : only.value === 'rated' ? x.rating : x.status === only.value))).sort((a, b) => (sort.value === 'rating' ? b.rating - a.rating : sort.value === 'title' ? L(a.r.title).localeCompare(L(b.r.title), locale.value) : b.at - a.at)))
const types = computed(() => Object.keys(TYPES).filter((k) => items.value.some((x) => x.type === k)))
const history = computed(() => lib.history.map((h) => ({ ...h, r: resolve(h.key) })).filter((h) => h.r))
const when = (ts) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(ts)
const newList = () => $q.dialog({ title: t('save.newList'), prompt: { model: '', isValid: (v) => v.trim().length > 1, label: t('save.listName') }, cancel: t('common.cancel'), ok: t('common.create') }).onOk((n) => lib.addList(n.trim()))
const delList = (l) => $q.dialog({ title: t('board.deleteTitle', { name: l.name }), message: t('collection.listDelete'), cancel: t('common.cancel'), ok: { label: t('common.delete'), color: 'negative' } }).onOk(() => lib.removeList(l.id))
const wipe = () => $q.dialog({ title: t('collection.clearHistory'), message: t('common.cantUndo'), cancel: t('common.cancel'), ok: t('common.delete') }).onOk(() => { lib.history = [] })
// statistics
const seen = computed(() => items.value.filter((x) => x.status === 'seen' && ['film', 'series'].includes(x.type)))
const tally = (fn) => { const n = {}; for (const x of seen.value) for (const v of fn(x.r.record)) n[v] = (n[v] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 7) }
const charts = computed(() => [
  ['decade', tally((r) => [Math.floor(r.year / 10) * 10]).sort((a, b) => a[0] - b[0]).map(([k, n]) => [t('facet.decadeOf', { y: k }), n])],
  ['country', tally((r) => r.countries).map(([k, n]) => [L(countryName(k)), n])],
  ['technique', tally((r) => r.techniques).map(([k, n]) => [L(record('technique', k).name), n])],
  ['genre', tally((r) => r.genres).map(([k, n]) => [t(`genre.${k}`), n])]
])
const rated = computed(() => items.value.filter((x) => x.rating)), avg = computed(() => (rated.value.length ? (rated.value.reduce((n, x) => n + x.rating, 0) / rated.value.length).toFixed(1) : '–'))
</script>

<template>
  <div class="wrap section">
    <h1>{{ t('collection.title') }}</h1><p class="read q-mt-md">{{ t('collection.lead') }}</p>
    <q-tabs v-model="tab" no-caps align="left" outside-arrows mobile-arrows><q-tab v-for="k in ['library', 'lists', 'history', 'stats']" :key="k" :name="k" :label="t(`collection.${k}`)" /></q-tabs>

    <div v-if="tab === 'library'" class="q-mt-lg">
      <template v-if="items.length">
        <div class="row-wrap"><button type="button" class="chip" :aria-pressed="!type" @click="type = ''">{{ t('collection.all') }} {{ items.length }}</button><button v-for="k in types" :key="k" type="button" class="chip" :aria-pressed="type === k" @click="type = k">{{ t(`typesMany.${k}`) }} {{ items.filter((x) => x.type === k).length }}</button></div>
        <div class="fl"><q-select v-model="only" outlined dense emit-value map-options :label="t('collection.show')" :options="[{ value: '', label: t('filter.any') }, ...['fav', 'want', 'watching', 'seen', 'rated', 'note'].map((v) => ({ value: v, label: t(`collection.only.${v}`) }))]" /><q-select v-model="sort" outlined dense emit-value map-options :label="t('filter.sort')" :options="['at', 'rating', 'title'].map((v) => ({ value: v, label: t(`collection.sort.${v}`) }))" /></div>
        <div v-if="list.length" class="grid" style="--min:180px"><div v-for="x in list" :key="x.key"><record-card :ref-key="x.key" /><p class="inf"><span v-if="x.rating" :aria-label="t('collection.stars', { n: x.rating })">{{ '★'.repeat(x.rating) }}</span><span v-if="x.status">{{ t(`status.${x.status}`) }}</span></p><p v-if="x.note" class="nt">{{ x.note }}</p></div></div>
        <p v-else class="muted">{{ t('filter.empty') }}</p>
      </template>
      <div v-else class="panel"><h2>{{ t('collection.emptyTitle') }}</h2><p class="read q-mt-md">{{ t('collection.empty') }}</p><q-btn no-caps unelevated class="btn-main" to="/films" :label="t('collection.browse')" /></div>
    </div>

    <div v-else-if="tab === 'lists'" class="q-mt-lg"><q-btn no-caps unelevated class="btn-main" icon="add" :label="t('save.newList')" @click="newList" /><p v-if="!lib.lists.length" class="q-mt-lg">{{ t('collection.noLists') }}</p><section v-for="l in lib.lists" :key="l.id" class="q-mt-xl"><div class="spread"><h2>{{ l.name }}</h2><q-btn flat no-caps icon="delete_outline" :label="t('common.delete')" @click="delList(l)" /></div><div v-if="l.keys.length" class="grid q-mt-md" style="--min:150px"><record-card v-for="k in l.keys" :key="k" :ref-key="k" /></div><p v-else class="muted">{{ t('collection.listEmpty') }}</p></section></div>

    <div v-else-if="tab === 'history'" class="q-mt-lg"><template v-if="history.length"><ul class="plain-list hi"><li v-for="h in history" :key="h.key"><q-icon :name="h.r.icon" size="22px" /><router-link :to="h.r.to">{{ L(h.r.title) }}</router-link><span class="muted">{{ when(h.at) }}</span></li></ul><q-btn flat no-caps class="q-mt-md" icon="delete_outline" :label="t('collection.clearHistory')" @click="wipe" /></template><p v-else>{{ t('collection.noHistory') }}</p></div>

    <div v-else class="q-mt-lg">
      <div class="nums"><div v-for="[k, v] in [['seen', seen.length], ['want', items.filter((x) => x.status === 'want').length], ['fav', items.filter((x) => x.fav).length], ['avg', avg], ['visited', lib.history.length], ['countries', prog.count('country')]]" :key="k"><b>{{ v }}</b><span>{{ t(`collection.stat.${k}`) }}</span></div></div>
      <p v-if="!seen.length" class="q-mt-lg">{{ t('collection.noStats') }}</p>
      <div v-else class="grid q-mt-xl" style="--min:300px"><section v-for="[k, rows] in charts" :key="k"><h3>{{ t(`collection.by.${k}`) }}</h3><div v-for="[n, v] in rows" :key="n" class="br"><span>{{ n }}</span><i :style="{ width: `${v / Math.max(...rows.map((r) => r[1])) * 100}%` }" /><b>{{ v }}</b></div></section></div>
    </div>
  </div>
</template>

<style scoped>
.fl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,260px));gap:12px;margin:18px 0 24px}
.inf{display:flex;gap:10px;margin:8px 0 0;color:var(--accent)}.nt{font-family:var(--font-read);font-style:italic;margin:4px 0 0;overflow-wrap:anywhere}
.hi li{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:20px}.nums b{display:block;font-family:var(--font-display);font-weight:400;font-size:2.6rem;line-height:1.1;color:var(--accent)}
.br{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) 28px;gap:10px;align-items:center;margin-top:10px;line-height:1.2}.br i{height:16px;background:var(--accent);border-radius:2px}
@media(max-width:560px){.hi li{grid-template-columns:30px minmax(0,1fr)}.hi .muted{grid-column:2}}
</style>
