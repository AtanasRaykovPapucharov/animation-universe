<script setup>
import { computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { useAchievementStore } from '@/stores/achievement'
import { record, countryName, cityName } from '@/services/catalog'
import DossierPage from '@/components/common/DossierPage.vue'
import RefChips from '@/components/common/RefChips.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import SourceList from '@/components/common/SourceList.vue'
const props = defineProps({ id: { type: String, required: true } })
const { t, L } = useLocalized()
const key = computed(() => `animator:${props.id}`)
const a = computed(() => record('animator', props.id))
watch(key, () => { if (a.value) useAchievementStore().record('animator', props.id, 4) }, { immediate: true })
</script>

<template>
  <dossier-page :ref-key="key" back="/animators" :lead="a ? L(a.bio) : ''" :kicker="a ? [a.name, a.born ? `${a.born}–${a.died || ''}` : ''].filter(Boolean).join(', ') : ''">
    <template v-if="a">
      <section class="fact"><b>{{ t('animator.idea') }}</b><span class="read">{{ L(a.idea) }}</span><p class="small muted q-mb-none q-mt-sm">{{ t('animator.ideaNote') }}</p></section>
      <section v-if="a.works.length"><h2>{{ t('animator.works') }}</h2><div class="grid q-mt-md" style="--min:150px"><record-card v-for="k in a.works" :key="k" :ref-key="k" /></div></section>
      <section><h2>{{ t('animator.links') }}</h2><dl class="facts q-mt-md"><template v-if="a.ll"><dt>{{ t('field.birthplace') }}</dt><dd>{{ L(cityName(a.place)) }}</dd></template><dt>{{ t('field.country') }}</dt><dd>{{ L(countryName(a.country)) }}</dd></dl><ref-chips class="q-mt-md" :refs="[...a.studios.map((s) => `studio:${s}`), ...a.techniques.map((s) => `technique:${s}`)]" /></section>
      <source-list :page="a.id === 'radev' ? '' : a.name.replace(/ \(.*?\)/, '')" :term="a.name" />
    </template>
  </dossier-page>
</template>
