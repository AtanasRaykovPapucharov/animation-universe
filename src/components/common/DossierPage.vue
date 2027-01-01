<script setup>
/** Shared layout of every record page: plate and tools on the left, story on the right. Records the visit. */
import { watch, computed } from 'vue'
import { useMeta } from 'quasar'
import { resolve } from '@/services/catalog'
import { useLocalized } from '@/composables/useLocalized'
import { useCollectionStore } from '@/stores/collection'
import ArtPlate from './ArtPlate.vue'
import SaveBar from './SaveBar.vue'
const props = defineProps({ refKey: { type: String, required: true }, back: { type: String, required: true }, lead: { type: String, default: '' }, kicker: { type: String, default: '' }, watchable: Boolean })
const { t, L } = useLocalized()
const r = computed(() => resolve(props.refKey))
watch(() => props.refKey, (k) => { if (resolve(k)) useCollectionStore().visit(k) }, { immediate: true })
useMeta(() => ({ title: r.value ? L(r.value.title) : t('notFound.title') }))
</script>

<template>
  <div class="wrap section">
    <p><router-link :to="back">{{ t('common.back') }}</router-link></p>
    <div v-if="r" class="two">
      <aside><art-plate :seed="refKey" :kind="r.type === 'series' ? 'film' : r.type" :title="L(r.title)" :sub="r.record.years || r.record.year" :tech="r.record.techniques?.[0]" :shape="r.record.shape" big /><p class="small muted q-mt-sm">{{ t('common.plateNote') }}</p><save-bar :ref-key="refKey" :watchable="watchable" /></aside>
      <article class="main"><header><h1>{{ L(r.title) }}</h1><p v-if="kicker" class="muted q-mt-sm">{{ kicker }}</p><p class="read q-mt-md">{{ lead }}</p></header><slot /></article>
    </div>
    <div v-else class="panel"><h2>{{ t('notFound.title') }}</h2><p>{{ t('notFound.record') }}</p></div>
  </div>
</template>

<style scoped>
.two{display:grid;grid-template-columns:minmax(230px,320px) minmax(0,1fr);gap:clamp(24px,5vw,64px)}
aside{align-self:start}
.main>*+*{margin-top:clamp(28px,4vw,44px)}
@media(max-width:800px){.two{grid-template-columns:minmax(0,1fr)}aside :deep(.plate){max-width:300px}.main{order:-1}}
</style>
