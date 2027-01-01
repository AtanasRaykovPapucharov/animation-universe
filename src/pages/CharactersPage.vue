<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { useFacets } from '@/composables/useFacets'
import { useCharactersStore } from '@/stores/characters'
import { SETS } from '@/engine/sets'
import ModuleHead from '@/components/common/ModuleHead.vue'
import ArchiveBrowser from '@/components/common/ArchiveBrowser.vue'
const { t } = useLocalized()
const store = useCharactersStore()
const facets = useFacets(['role', 'origin', 'studio', 'country', 'genre', 'technique', 'decade', 'shape'])
</script>

<template>
  <div><module-head :title="t('characters.title')" :lead="t('characters.lead')" bg="#8a3a4c" :draw="SETS.two" /><archive-browser :store="store" type="character" :facets="facets" :fields="['bg','name','creators','trait','design']" /></div>
</template>
