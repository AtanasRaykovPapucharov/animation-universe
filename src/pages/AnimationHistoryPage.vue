<script setup>
import { computed, watch, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { HISTORY } from '@/data/history'
import { ERAS, SAMPLES, drawDisc } from '@/engine/styles'
import { useAchievementStore } from '@/stores/achievement'
import { resolveAll } from '@/services/catalog'
import { commons } from '@/services/links'
import ModuleHead from '@/components/common/ModuleHead.vue'
import AnimStage from '@/components/animation/AnimStage.vue'
import RefChips from '@/components/common/RefChips.vue'
const props = defineProps({ id: { type: String, default: '' } })
const { t, L } = useLocalized()
const router = useRouter()
const a = useAchievementStore()
const box = ref(null), rail = ref(null)
const cur = computed(() => HISTORY.find((h) => h.id === props.id) || HISTORY[0])
const i = computed(() => HISTORY.indexOf(cur.value))
const art = computed(() => { const k = cur.value.sample; return k === 'disc' ? (c, w, h, f) => drawDisc(c, w, h, f) : ERAS.find((e) => e.id === k)?.draw || SAMPLES[k] })
const by = (...types) => resolveAll(cur.value.refs).filter((r) => types.includes(r.type)).map((r) => r.key)
const go = (n) => router.push(`/history/${HISTORY[n].id}`)
watch(() => props.id, async (id) => { if (id) { a.record('history', id, 6); await nextTick(); box.value?.scrollIntoView({ block: 'start' }) } await nextTick(); const on = rail.value?.querySelector('.on'); if (on) { rail.value.scrollLeft = on.offsetLeft - rail.value.offsetLeft - 160 } }, { immediate: true })
</script>

<template>
  <div>
    <module-head :title="t('history.title')" :lead="t('history.lead')" bg="#4a2f80" :draw="ERAS[1].draw" />
    <div class="wrap section">
      <nav ref="rail" class="rail" :aria-label="t('history.rail')"><router-link v-for="h in HISTORY" :key="h.id" :to="`/history/${h.id}`" :class="{ on: h.id === cur.id, seen: a.has('history', h.id) }"><b>{{ h.span[0] }}</b><span>{{ L(h.name) }}</span></router-link></nav>
      <article ref="box" class="two">
        <div><anim-stage :key="cur.sample" :draw="art" controls ratio="4 / 3" /><p class="small muted q-mt-sm">{{ t('common.original') }} <a :href="commons(cur.name.en)" target="_blank" rel="noopener">{{ t('history.realImages') }}</a></p></div>
        <div class="tx">
          <p class="yr">{{ cur.span[0] }}–{{ cur.span[1] }}</p><h2>{{ L(cur.name) }}</h2><p class="read q-mt-md">{{ L(cur.context) }}</p>
          <dl class="facts"><dt>{{ t('history.innovation') }}</dt><dd>{{ L(cur.innovation) }}</dd><dt>{{ t('history.movement') }}</dt><dd>{{ L(cur.movement) }}</dd></dl>
          <p class="fact q-mt-lg"><b>{{ t('common.fact') }}</b>{{ L(cur.fact) }}</p>
          <template v-for="[k, ty] in [['films', ['film', 'series']], ['people', ['animator']], ['studios', ['studio']], ['more', ['character', 'technique']]]" :key="k"><div v-if="by(...ty).length" class="q-mt-lg"><h4 class="q-mb-sm">{{ t(`history.${k}`) }}</h4><ref-chips :refs="by(...ty)" /></div></template>
          <div class="row-wrap q-mt-xl"><q-btn no-caps flat class="btn-line" icon="arrow_back" :disable="i === 0" :label="t('common.prev')" @click="go(i - 1)" /><q-btn no-caps unelevated class="btn-main" icon-right="arrow_forward" :disable="i === HISTORY.length - 1" :label="t('common.next')" @click="go(i + 1)" /></div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.rail{display:flex;gap:0;overflow-x:auto;padding-bottom:12px;margin-bottom:36px;scroll-snap-type:x proximity}
.rail a{flex:0 0 150px;scroll-snap-align:start;color:var(--ink-2);text-decoration:none;border-top:5px solid var(--line);padding:10px 12px 10px 0;line-height:1.25}
.rail b{display:block;font-family:var(--font-display);font-weight:400;font-size:1.25rem;color:var(--ink)}
.rail .seen{border-color:var(--accent)}.rail .on{border-color:var(--hot);color:var(--ink);font-weight:600}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(20px,5vw,64px);align-items:start;scroll-margin-top:90px}
.yr{font-family:var(--font-display);font-size:1.6rem;color:var(--accent);margin-bottom:4px}
@media(max-width:860px){.two{grid-template-columns:minmax(0,1fr)}}
</style>
