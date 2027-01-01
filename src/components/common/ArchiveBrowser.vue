<script setup>
/**
 * Search, filters, sorting and paging for any record set.
 * facets: [{ key, label, values(record) → ids, text(id) → label }]
 */
import { computed, ref, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { matches } from '@/services/search'
import { titleOf } from '@/services/catalog'
import RecordCard from './RecordCard.vue'
const props = defineProps({ store: { type: Object, required: true }, type: { type: String, required: true }, facets: { type: Array, default: () => [] }, fields: { type: Array, default: () => ['bg', 'en', 'original', 'name'] }, min: { type: String, default: '190px' } })
const { t, L, locale } = useLocalized()
const PAGE = 24
const shown = ref(PAGE)
const view = computed(() => props.store.view)
watch(() => JSON.stringify(props.store.view), () => { shown.value = PAGE })
const fits = (r, skip) => (!view.value.q || matches(r, view.value.q, props.fields)) && props.facets.every((f) => f.key === skip || !view.value.filters[f.key] || f.values(r).includes(view.value.filters[f.key]))
const options = (f) => {
  const n = {}
  for (const r of props.store.all) if (fits(r, f.key)) for (const v of new Set(f.values(r))) n[v] = (n[v] || 0) + 1
  const list = Object.entries(n).map(([value, c]) => ({ value, label: `${f.text(value)} (${c})`, s: f.text(value) }))
  return [{ value: '', label: t('filter.any') }, ...list.sort((a, b) => a.s.localeCompare(b.s, locale.value, { numeric: true }))]
}
const list = computed(() => {
  const { sort, dir } = view.value
  const key = (r) => (sort === 'title' ? L(titleOf(props.type, r)) : r.year || r.born || 0)
  return props.store.all.filter((r) => fits(r)).sort((a, b) => { const x = key(a), y = key(b); return (typeof x === 'string' ? x.localeCompare(y, locale.value) : x - y) * dir })
})
const dirty = computed(() => view.value.q || Object.values(view.value.filters).some(Boolean))
</script>

<template>
  <div class="wrap section">
    <div class="tools">
      <q-input v-model="view.q" outlined clearable debounce="120" class="q" :label="t('filter.search')" @clear="view.q = ''"><template #prepend><q-icon name="search" /></template></q-input>
      <q-select v-for="f in facets" :key="f.key" :model-value="view.filters[f.key] || ''" outlined emit-value map-options :options="options(f)" :label="f.label" @update:model-value="(v) => store.setFilter(f.key, v)" />
      <q-select v-model="view.sort" outlined emit-value map-options :options="[{ value: 'year', label: t('filter.byYear') }, { value: 'title', label: t('filter.byTitle') }]" :label="t('filter.sort')"><template #after><q-btn flat round :icon="view.dir === 1 ? 'arrow_upward' : 'arrow_downward'" :aria-label="t('filter.direction')" @click="view.dir *= -1" /></template></q-select>
    </div>
    <div class="spread q-my-md"><p class="q-mb-none" aria-live="polite">{{ t('filter.count', list.length) }}</p><q-btn v-if="dirty" flat no-caps icon="restart_alt" :label="t('filter.clear')" @click="store.reset()" /></div>
    <div v-if="list.length" class="grid" :style="{ '--min': min }"><record-card v-for="r in list.slice(0, shown)" :key="r.id" :ref-key="`${type}:${r.id}`" /></div>
    <div v-else class="panel"><h3>{{ t('filter.emptyTitle') }}</h3><p>{{ t('filter.empty') }}</p><q-btn no-caps unelevated class="btn-main" :label="t('filter.clear')" @click="store.reset()" /></div>
    <div v-if="list.length > shown" class="text-center q-mt-lg"><q-btn no-caps flat class="btn-line" :label="t('filter.more', { n: list.length - shown })" @click="shown += PAGE" /></div>
  </div>
</template>

<style scoped>
.tools{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))}
.q{grid-column:1/-1}
@media(max-width:600px){.tools{grid-template-columns:1fr 1fr}}
</style>
