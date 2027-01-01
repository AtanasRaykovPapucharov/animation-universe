<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { GALLERIES } from '@/data/museum'
import { ERAS, SAMPLES, drawDisc } from '@/engine/styles'
import { commons } from '@/services/links'
import { useAchievementStore } from '@/stores/achievement'
import AnimStage from '@/components/animation/AnimStage.vue'
import RecordCard from '@/components/common/RecordCard.vue'
import { ref } from 'vue'
const props = defineProps({ id: { type: String, default: '' } })
const { t, L } = useLocalized()
const router = useRouter()
const a = useAchievementStore()
const slit = ref(true)
const g = computed(() => GALLERIES.find((x) => x.id === props.id))
const i = computed(() => GALLERIES.indexOf(g.value))
const pic = (k) => (k === 'disc' ? (c, w, h, f) => drawDisc(c, w, h, f, { slit: slit.value }) : ERAS.find((e) => e.id === k)?.draw || SAMPLES[k])
const art = computed(() => pic(g.value.live))
watch(() => props.id, (id) => { if (g.value) a.record('gallery', id, 8) }, { immediate: true })
</script>

<template>
  <div>
    <template v-if="!g">
      <header class="lobby"><div class="wrap section"><h1>{{ t('museum.title') }}</h1><p class="read q-mt-md">{{ t('museum.lead') }}</p></div></header>
      <div class="doors"><router-link v-for="(x, n) in GALLERIES" :key="x.id" :to="`/museum/${x.id}`" class="door" :style="{ background: x.hues[0] }"><anim-stage :draw="pic(x.live)" ratio="auto" /><span><small>{{ t('museum.room', { n: n + 1 }) }}<q-icon v-if="a.has('gallery', x.id)" name="check" /></small><b>{{ L(x.name) }}</b></span></router-link></div>
    </template>
    <article v-else :key="g.id">
      <header class="hall" :style="{ background: g.hues[0] }"><div class="wrap in">
        <div><p class="rm">{{ t('museum.room', { n: i + 1 }) }}</p><h1>{{ L(g.name) }}</h1><p class="read q-mt-md">{{ L(g.wall) }}</p><p class="small"><router-link to="/museum">{{ t('museum.lobby') }}</router-link></p></div>
        <figure><div class="frame"><anim-stage :draw="art" ratio="4 / 3" /></div><figcaption><b>{{ t('museum.live') }}</b> {{ L(g.notes[0]) }}<q-toggle v-if="g.live === 'disc'" v-model="slit" color="deep-orange-4" :label="t('museum.slit')" /></figcaption></figure>
      </div></header>
      <div class="wrap section">
        <h2>{{ t('museum.exhibits') }}</h2>
        <div class="wall"><div v-for="k in g.refs" :key="k" class="ex"><record-card :ref-key="k" /></div></div>
        <section class="fact q-mt-xl"><b>{{ t('museum.photos') }}</b>{{ t('museum.photosText') }} <a :href="commons(g.archive)" target="_blank" rel="noopener">{{ t('source.commons') }}</a></section>
        <div class="spread q-mt-xl"><q-btn no-caps flat class="btn-line" icon="arrow_back" :disable="!i" :label="t('museum.prev')" @click="router.push(`/museum/${GALLERIES[i - 1].id}`)" /><q-btn no-caps unelevated class="btn-main" icon-right="arrow_forward" :label="t(i < 9 ? 'museum.next' : 'museum.lobby')" @click="router.push(i < 9 ? `/museum/${GALLERIES[i + 1].id}` : '/museum')" /></div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.lobby{background:#0e1030;color:#f5eddc}.lobby .section{padding-bottom:32px}
.doors{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));background:#0e1030}
.door{position:relative;height:clamp(260px,32vw,380px);overflow:hidden;color:#f5eddc;text-decoration:none}
.door :deep(.stage){position:absolute;inset:0}.door :deep(canvas){height:100%;border-radius:0}
.door span{position:absolute;inset:auto 0 0;background:#0e1030;padding:12px 18px 16px;display:flex;flex-direction:column}.door small{color:#c3bfdc;font-size:.95rem}.door b{font-family:var(--font-display);font-weight:400;font-size:1.3rem;line-height:1.15}.door:hover b{text-decoration:underline;text-underline-offset:5px}
.hall{color:#f5eddc;--accent:#f5eddc}.in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:clamp(24px,5vw,72px);align-items:center;padding-block:clamp(32px,6vw,72px)}
.hall .q-toggle{color:#f5eddc}.rm{font-family:var(--font-display);font-size:1.3rem;margin-bottom:8px}
figure{margin:0}.frame{border:14px solid #e6bd6a;box-shadow:inset 0 0 0 3px #7a5a20,0 18px 40px rgba(0,0,0,.35)}.frame :deep(canvas){border-radius:0}figcaption{margin-top:14px;font-size:1rem}
.wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:36px 28px;margin-top:28px;align-items:center}
.ex:nth-child(3n+2){margin-top:28px}
@media(max-width:820px){.in{grid-template-columns:minmax(0,1fr)}.wall{grid-template-columns:1fr 1fr;gap:18px}.ex:nth-child(3n+2){margin-top:0}}
</style>
