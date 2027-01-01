<script setup>
import { useAchievementStore } from '@/stores/achievement'
useAchievementStore().visit()
</script>

<template>
  <router-view />
</template>
