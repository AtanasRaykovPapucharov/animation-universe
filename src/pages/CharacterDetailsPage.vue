<script setup>
import { computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { useAchievementStore } from '@/stores/achievement'
import { record, resolve, countryName, peopleOf } from '@/services/catalog'
import { CHARACTERS } from '@/data/characters'
import DossierPage from '@/components/common/DossierPage.vue'
import RefChips from '@/components/common/RefChips.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import SourceList from '@/components/common/SourceList.vue'
const props = defineProps({ id: { type: String, required: true } })
const { t, L } = useLocalized()
const key = computed(() => `character:${props.id}`)
const c = computed(() => record('character', props.id))
const home = computed(() => (c.value?.from ? resolve(c.value.from) : null))
watch(key, () => { if (c.value) useAchievementStore().record('character', props.id, 3) }, { immediate: true })
const related = computed(() => CHARACTERS.filter((x) => x.id !== c.value.id && (x.from && x.from === c.value.from || x.roles[0] === c.value.roles[0] && x.shape === c.value.shape)).slice(0, 6).map((x) => `character:${x.id}`))
</script>

<template>
  <dossier-page :ref-key="key" back="/characters" :lead="c ? L(c.trait) : ''" :kicker="c?.name">
    <template v-if="c">
      <section><h2>{{ t('character.design') }}</h2><p class="q-mt-md">{{ L(c.design) }}</p><p><b>{{ t(`shape.${c.shape}`) }}.</b> {{ t(`shapeRead.${c.shape}`) }}</p></section>
      <section v-if="c.evolution"><h2>{{ t('character.evolution') }}</h2><p class="q-mt-md">{{ L(c.evolution) }}</p></section>
      <section v-if="home"><h2>{{ t('character.story') }}</h2><p class="q-mt-md">{{ L(home.record.synopsis) }}</p><ref-chips :refs="[c.from]" /></section>
      <section><h2>{{ t('film.credits') }}</h2><dl class="facts q-mt-md"><dt>{{ t('field.first') }}</dt><dd>{{ c.year }}</dd><dt>{{ t('field.creators') }}</dt><dd>{{ c.creators.join(', ') }}</dd><dt>{{ t('field.country') }}</dt><dd>{{ L(countryName(c.country)) }}</dd><dt>{{ t('field.roles') }}</dt><dd>{{ c.roles.map((r) => t(`role.${r}`)).join(', ') }}</dd></dl></section>
      <section v-if="peopleOf(key).length || home?.record.studios || c.studio"><h2>{{ t('film.people') }}</h2><ref-chips class="q-mt-md" :refs="[...peopleOf(key), ...(home?.record.studios || [c.studio]).map((s) => `studio:${s}`)]" /></section>
      <section v-if="related.length"><h2>{{ t('character.related') }}</h2><div class="grid q-mt-md" style="--min:150px"><record-card v-for="k in related" :key="k" :ref-key="k" /></div></section>
      <section class="panel"><h3>{{ t('character.try') }}</h3><p class="q-mt-sm">{{ t('character.tryText') }}</p><q-btn no-caps unelevated class="btn-main" to="/character-design" :label="t('character.tryBtn')" /></section>
      <source-list :page="home?.record.wiki || c.name" :term="c.name" />
    </template>
  </dossier-page>
</template>
