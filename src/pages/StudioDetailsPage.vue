<script setup>
import { computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { useAchievementStore } from '@/stores/achievement'
import { record, countryName, cityName, worksOf } from '@/services/catalog'
import { ANIMATORS } from '@/data/animators'
import DossierPage from '@/components/common/DossierPage.vue'
import RefChips from '@/components/common/RefChips.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import SourceList from '@/components/common/SourceList.vue'
const props = defineProps({ id: { type: String, required: true } })
const { t, L } = useLocalized()
const key = computed(() => `studio:${props.id}`)
const s = computed(() => record('studio', props.id))
watch(key, () => { if (s.value) useAchievementStore().record('studio', props.id, 4) }, { immediate: true })
const works = computed(() => worksOf.studio(props.id))
const people = computed(() => ANIMATORS.filter((a) => a.studios.includes(props.id)).map((a) => `animator:${a.id}`))
const links = computed(() => [...(s.value.site ? [[t('source.official'), s.value.site]] : []), ...(s.value.links || [])])
</script>

<template>
  <dossier-page :ref-key="key" back="/studios" :lead="s ? L(s.identity) : ''" :kicker="s ? `${L(cityName(s.city))}, ${L(countryName(s.country))}` : ''">
    <template v-if="s">
      <section><h2>{{ t('studio.history') }}</h2><p class="q-mt-md">{{ L(s.history) }}</p></section>
      <section><h2>{{ t('studio.milestones') }}</h2><ol class="line q-mt-md"><li v-for="[y, n] in s.milestones" :key="y + L(n)"><b>{{ y }}</b><span>{{ L(n) }}</span></li></ol></section>
      <section><h2>{{ t('studio.data') }}</h2><dl class="facts q-mt-md"><dt>{{ t('field.founded') }}</dt><dd>{{ s.year }}<template v-if="s.closed"> – {{ s.closed }}</template></dd><dt>{{ t('field.founders') }}</dt><dd>{{ s.founders.join(', ') }}</dd><dt>{{ t('facet.status') }}</dt><dd>{{ t(`studioStatus.${s.status}`) }}</dd></dl><ref-chips class="q-mt-md" :refs="[...s.techniques.map((x) => `technique:${x}`), `country:${s.country}`]" /></section>
      <section v-if="works.length"><h2>{{ t('studio.works') }}</h2><div class="grid q-mt-md" style="--min:150px"><record-card v-for="k in works" :key="k" :ref-key="k" /></div></section>
      <section v-if="people.length || s.related"><h2>{{ t('studio.people') }}</h2><ref-chips class="q-mt-md" :refs="[...people, ...(s.related || []).map((x) => `studio:${x}`)]" /></section>
      <source-list :page="s.id === 'sofia' ? '' : s.name.replace(/ \(.*\)/, '')" :term="s.en || s.name" :links="links" />
    </template>
  </dossier-page>
</template>

<style scoped>
.line{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:18px 12px}
.line li{border-top:3px solid var(--accent);padding-top:10px;display:flex;flex-direction:column}
.line b{font-family:var(--font-display);font-weight:400;font-size:1.4rem}
</style>
