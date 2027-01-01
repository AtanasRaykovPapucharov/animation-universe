<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { LEVELS, LESSONS } from '@/data/academy'
import { useAcademyStore } from '@/stores/academy'
import { DEMOS } from '@/engine/principles'
import ModuleHead from '@/components/common/ModuleHead.vue'
const { t, L } = useLocalized()
const ac = useAcademyStore()
const draw = (c, w, h, f) => DEMOS.secondary.draw(c, w, h, f, { amount: 1, mood: 0.95 })
</script>

<template>
  <div>
    <module-head :title="t('academy.title')" :lead="t('academy.lead')" bg="#e6bd6a" ink="#14163a" :draw="draw"><q-btn no-caps unelevated class="nx" :to="`/academy/${ac.next.id}`" icon="school" :label="t(ac.total ? 'academy.continue' : 'academy.start', { name: L(ac.next.name) })" /></module-head>
    <div class="wrap section">
      <section v-for="lv in LEVELS" :key="lv.id" class="lv">
        <div class="hd"><h2>{{ lv.id }}. {{ L(lv.name) }}</h2><p class="read">{{ L(lv.goal) }}</p><q-linear-progress :value="ac.levelProgress(lv.id)" size="12px" rounded :aria-label="L(lv.name)" /><p class="muted small q-mt-sm">{{ t('academy.progress', { n: LESSONS.filter((l) => l.level === lv.id && ac.done[l.id]).length, all: LESSONS.filter((l) => l.level === lv.id).length }) }}</p></div>
        <ol class="plain-list"><li v-for="l in LESSONS.filter((x) => x.level === lv.id)" :key="l.id"><router-link :to="`/academy/${l.id}`"><q-icon :name="ac.done[l.id] ? 'check_circle' : 'radio_button_unchecked'" size="24px" :class="{ ok: ac.done[l.id] }" /><span>{{ L(l.name) }}</span></router-link></li></ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.nx{background:#14163a!important;color:#f5eddc!important;min-height:48px;padding:10px 20px}
.lv{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.8fr);gap:20px 56px;padding-block:32px;border-top:1px solid var(--line)}
.lv:first-child{border:0;padding-top:0}
ol{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:2px 24px;align-content:start}
li a{display:flex;gap:12px;align-items:center;min-height:48px;color:var(--ink);text-decoration:none;font-size:1.08rem;line-height:1.25}li a:hover{color:var(--accent)}.ok{color:var(--accent)}
@media(max-width:800px){.lv{grid-template-columns:minmax(0,1fr)}}
</style>
