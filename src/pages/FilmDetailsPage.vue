<script setup>
import { computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { useAchievementStore } from '@/stores/achievement'
import { record, countryName, castOf, peopleOf, isStopMotion, worksOf, titleOf } from '@/services/catalog'
import { trailer } from '@/services/links'
import { SAMPLES } from '@/engine/styles'
import DossierPage from '@/components/common/DossierPage.vue'
import RefChips from '@/components/common/RefChips.vue'
import SourceList from '@/components/common/SourceList.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import AnimStage from '@/components/animation/AnimStage.vue'
const props = defineProps({ id: { type: String, required: true }, type: { type: String, default: 'film' } })
const { t, L } = useLocalized()
const key = computed(() => `${props.type}:${props.id}`)
const f = computed(() => record(props.type, props.id))
watch(key, () => {
  const r = f.value; if (!r) return
  const a = useAchievementStore()
  a.record(props.type, r.id, 4)
  if (r.studios?.includes('disney')) a.record('disney', r.id)
  if (r.countries.includes('jp')) a.record('anime', r.id)
  if (isStopMotion(r)) a.record('stopmotion', r.id)
  if (r.countries.includes('bg') || ['vaysha', 'physics'].includes(r.id)) a.record('bulgarian', r.id)
}, { immediate: true })
const rows = computed(() => {
  const r = f.value
  return [
    ['original', r.original], ['bgTitle', r.bg + (r.bgWorking ? ` (${t('film.working')})` : '')], ['enTitle', r.en], ['year', r.years || r.year],
    ['country', r.countries.map((c) => L(countryName(c))).join(', ')], ['director', r.directors?.join(', ')], ['creators', r.creators?.join(', ')], ['writers', r.writers?.join(', ')],
    ['producers', r.producers?.join(', ')], ['designers', r.designers?.join(', ')], ['animators', r.animators?.join(', ')],
    ['technique', r.techniques.map((x) => L(record('technique', x).name)).join(', ')], ['genre', r.genres.map((g) => t(`genre.${g}`)).join(', ')]
  ].filter(([, v]) => v)
})
const sample = computed(() => SAMPLES[record('technique', f.value.techniques[0])?.sample])
const related = computed(() => {
  const r = f.value, set = new Set((r.related || []).map((x) => `${props.type}:${x}`))
  for (const s of r.studios || []) worksOf.studio(s).forEach((k) => set.add(k))
  worksOf.technique(r.techniques[0]).filter((k) => { const o = record(...k.split(':')); return o.genres.some((g) => r.genres.includes(g)) }).forEach((k) => set.add(k))
  set.delete(key.value)
  return [...set].slice(0, 6)
})
const people = computed(() => peopleOf(key.value)), cast = computed(() => castOf(key.value))
</script>

<template>
  <dossier-page :ref-key="key" :back="type === 'film' ? '/films' : '/series'" :lead="f ? L(f.synopsis) : ''" :kicker="f && f.original !== L(titleOf(type, f)) ? f.original : ''" watchable>
    <template v-if="f">
      <p v-if="f.lost" class="fact"><b>{{ t('film.lost') }}</b>{{ t('film.lostText') }}</p>
      <section v-if="f.production"><h2>{{ t('film.production') }}</h2><p class="q-mt-md">{{ L(f.production) }}</p></section>
      <section class="fact"><b>{{ t('common.fact') }}</b>{{ L(f.fact) }}</section>
      <section v-if="f.awards"><h2>{{ t('film.awards') }}</h2><ul><li v-for="a in f.awards" :key="a.en">{{ L(a) }}</li></ul></section>
      <section><h2>{{ t('film.credits') }}</h2><dl class="facts q-mt-md"><template v-for="[k, v] in rows" :key="k"><dt>{{ t(`field.${k}`) }}</dt><dd>{{ v }}</dd></template></dl><p class="small muted q-mt-md">{{ t('film.creditsNote') }}</p></section>
      <section v-if="sample"><h2>{{ t('film.techniqueIn') }}</h2><p class="q-mt-md">{{ L(record('technique', f.techniques[0]).how) }}</p><anim-stage :draw="sample" controls /><p class="small muted q-mt-sm">{{ t('common.original') }}</p><ref-chips class="q-mt-md" :refs="f.techniques.map((x) => `technique:${x}`)" /></section>
      <section v-if="people.length || f.studios || cast.length"><h2>{{ t('film.people') }}</h2><ref-chips class="q-mt-md" :refs="[...people, ...(f.studios || []).map((s) => `studio:${s}`), ...cast]" /></section>
      <section><h2>{{ t('film.watch') }}</h2><p class="q-mt-md">{{ t('film.watchText') }}</p><a class="chip" :href="trailer(f.en, f.year)" target="_blank" rel="noopener"><q-icon name="play_circle" />{{ t('film.trailer') }}</a></section>
      <section v-if="related.length"><h2>{{ t('film.related') }}</h2><div class="grid q-mt-md" style="--min:150px"><record-card v-for="k in related" :key="k" :ref-key="k" /></div></section>
      <source-list :page="f.wiki" :term="f.en" :links="f.links" />
    </template>
  </dossier-page>
</template>
