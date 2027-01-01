<script setup>
import { computed } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { wiki, commons } from '@/services/links'
const props = defineProps({ page: { type: String, default: '' }, term: { type: String, default: '' }, links: { type: Array, default: () => [] } })
const { t } = useLocalized()
const all = computed(() => [...props.links, ...(props.page ? [[t('source.wiki'), wiki(props.page)]] : []), ...(props.term ? [[t('source.commons'), commons(props.term)]] : [])])
</script>

<template>
  <section>
    <h3>{{ t('source.title') }}</h3>
    <ul class="plain-list"><li v-for="[n, u] in all" :key="u"><a :href="u" target="_blank" rel="noopener">{{ n }}</a></li></ul>
    <p class="small muted">{{ t('source.note') }}</p>
  </section>
</template>

<style scoped>ul{margin:10px 0}li{padding:4px 0}</style>
