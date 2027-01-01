<script setup>
import { computed } from 'vue'
import { resolveAll } from '@/services/catalog'
import { useLocalized } from '@/composables/useLocalized'
const props = defineProps({ refs: { type: Array, default: () => [] } })
const { L } = useLocalized()
const list = computed(() => resolveAll(props.refs))
</script>

<template>
  <div v-if="list.length" class="row-wrap"><router-link v-for="r in list" :key="r.key" :to="r.to" class="chip"><q-icon :name="r.icon" />{{ L(r.title) }}</router-link></div>
</template>
