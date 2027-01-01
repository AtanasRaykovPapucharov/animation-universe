<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { useFacets } from '@/composables/useFacets'
import { useSeriesStore } from '@/stores/series'
import { ERAS } from '@/engine/styles'
import ModuleHead from '@/components/common/ModuleHead.vue'
import ArchiveBrowser from '@/components/common/ArchiveBrowser.vue'
const { t } = useLocalized()
const store = useSeriesStore()
const facets = useFacets(['country', 'technique', 'genre', 'decade', 'studio'])
</script>

<template>
  <div><module-head :title="t('series.title')" :lead="t('series.lead')" bg="#1f5a66" :draw="ERAS[3].draw" /><archive-browser :store="store" type="series" :facets="facets" :fields="['bg','en','original','creators','year','synopsis']" /></div>
</template>
