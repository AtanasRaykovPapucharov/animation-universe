<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { useFacets } from '@/composables/useFacets'
import { useFilmsStore } from '@/stores/films'
import { SETS } from '@/engine/sets'
import ModuleHead from '@/components/common/ModuleHead.vue'
import ArchiveBrowser from '@/components/common/ArchiveBrowser.vue'
const { t } = useLocalized()
const store = useFilmsStore()
const facets = useFacets(['kind', 'country', 'technique', 'genre', 'decade', 'studio'])
</script>

<template>
  <div><module-head :title="t('films.title')" :lead="t('films.lead')" bg="#2a1b5e" :draw="SETS.cinema" /><archive-browser :store="store" type="film" :facets="facets" :fields="['bg','en','original','directors','year','synopsis']" /></div>
</template>
