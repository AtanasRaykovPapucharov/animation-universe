<script setup>
import { computed } from 'vue'
import { resolve, cityName } from '@/services/catalog'
import { useLocalized } from '@/composables/useLocalized'
import { useCollectionStore } from '@/stores/collection'
import ArtPlate from './ArtPlate.vue'
const props = defineProps({ refKey: { type: String, required: true } })
const { L, t } = useLocalized()
const lib = useCollectionStore()
const r = computed(() => resolve(props.refKey))
const mine = computed(() => lib.items[props.refKey])
const PLATES = ['film', 'series', 'character', 'studio', 'animator']
const sub = computed(() => {
  const x = r.value.record
  if (r.value.type === 'animator') return x.born ? `${x.born}–${x.died || ''}` : ''
  if (r.value.type === 'studio') return `${L(cityName(x.city))}, ${x.year}`
  return x.years || x.year || ''
})
</script>

<template>
  <router-link v-if="r" :to="r.to" class="tile card">
    <art-plate v-if="PLATES.includes(r.type)" :seed="refKey" :kind="r.type === 'series' ? 'film' : r.type" :title="L(r.title)" :sub="sub" :tech="r.record.techniques?.[0]" :shape="r.record.shape" />
    <div v-else class="txt"><q-icon :name="r.icon" size="30px" /><b>{{ L(r.title) }}</b><span class="muted small">{{ t(`types.${r.type}`) }}</span></div>
    <span v-if="mine" class="mark"><q-icon :name="mine.fav ? 'favorite' : mine.status === 'seen' ? 'check' : 'bookmark'" size="18px" /></span>
  </router-link>
</template>

<style scoped>
.card{position:relative;border-radius:var(--r)}
.card:hover :deep(.cap b){text-decoration:underline;text-underline-offset:4px}
.txt{background:var(--panel);border-radius:var(--r);padding:20px;min-height:150px;display:flex;flex-direction:column;gap:6px;height:100%}
.txt b{font-family:var(--font-display);font-weight:400;font-size:1.15rem;margin-top:auto}
.mark{position:absolute;top:8px;right:8px;background:#f2755c;color:#14163a;border-radius:50%;width:32px;height:32px;display:grid;place-items:center}
</style>
