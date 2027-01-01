<script setup>
import { computed, ref } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { useAppStore } from '@/stores/app'
import { useBookStore } from '@/stores/book'
import { useAchievementStore } from '@/stores/achievement'
import { drawHero, HERO_FRAMES } from '@/engine/scene'
import { SETS } from '@/engine/sets'
import { DEMOS } from '@/engine/principles'
import { FILMS } from '@/data/films'
import { SERIES } from '@/data/series'
import { CHARACTERS } from '@/data/characters'
import { STUDIOS } from '@/data/studios'
import { ANIMATORS } from '@/data/animators'
import { HISTORY } from '@/data/history'
import { LESSONS } from '@/data/academy'
import { pickOfDay } from '@/services/daily'
import AnimStage from '@/components/animation/AnimStage.vue'
import RecordCard from '@/components/common/RecordCard.vue'
const { t, L } = useLocalized()
const app = useAppStore()
const book = useBookStore()
const progress = useAchievementStore()
const place = ref(typeof window !== 'undefined' && window.innerWidth < 800 ? 0.5 : 0.72)
const hero = computed(() => { const onion = app.onion; return (c, w, h, f) => drawHero(c, w, h, f, { onion, place: w < 700 ? 0.5 : place.value }) })
const today = computed(() => [`film:${pickOfDay(FILMS).id}`, `animator:${pickOfDay(ANIMATORS, 3).id}`, `character:${pickOfDay(CHARACTERS, 5).id}`, `studio:${pickOfDay(STUDIOS, 2).id}`])
const totals = [['films', FILMS.length, '/films'], ['series', SERIES.length, '/series'], ['characters', CHARACTERS.length, '/characters'], ['studios', STUDIOS.length, '/studios'], ['animators', ANIMATORS.length, '/animators'], ['history', HISTORY.length, '/history'], ['lessons', LESSONS.length, '/academy']]
const squash = { amount: 1, beat: 18 }
const lab = (c, w, h, f) => DEMOS.squash.draw(c, w, h, f % 36, squash)
</script>

<template>
  <div>
    <section class="hero">
      <anim-stage class="film" :draw="hero" :frames="HERO_FRAMES" controls ratio="auto" :label="t('home.heroLabel')" />
      <div class="wrap over"><div class="tx">
        <h1>{{ t('home.title') }}</h1>
        <p class="read">{{ t('home.lead') }}</p>
        <div class="row-wrap"><q-btn no-caps unelevated class="go" to="/book" icon="menu_book" :label="t(book.started ? 'home.continue' : 'home.start')" /><q-btn no-caps flat class="alt" to="/discover" :label="t('home.discover')" /></div>
      </div></div>
      <button type="button" class="chip onion" :aria-pressed="app.onion" @click="app.onion = !app.onion">{{ t('home.onion') }}</button>
    </section>

    <section class="wrap section">
      <div class="spread"><h2>{{ t('home.today') }}</h2><router-link to="/discover">{{ t('home.todayMore') }}</router-link></div>
      <div class="grid q-mt-lg day" style="--min:180px"><div v-for="(k, i) in today" :key="k"><p class="muted q-mb-sm">{{ t(`home.day${i}`) }}</p><record-card :ref-key="k" /></div></div>
    </section>

    <section class="band" style="background:#1a1744;color:#f5eddc"><div class="wrap duo">
      <anim-stage :draw="SETS.desk" ratio="4 / 3" /><div><h2>{{ t('home.bookTitle') }}</h2><p class="read q-mt-md">{{ t('home.bookText') }}</p><q-btn no-caps unelevated class="go" to="/book" :label="t(book.started ? 'home.continue' : 'home.start')" /></div>
    </div></section>

    <section class="band" style="background:#e6bd6a;color:#14163a"><div class="wrap duo rev">
      <div><h2>{{ t('home.labTitle') }}</h2><p class="read q-mt-md">{{ t('home.labText') }}</p><div class="row-wrap"><q-btn no-caps unelevated class="dark" to="/lab" :label="t('home.labBtn')" /><q-btn no-caps flat to="/academy" :label="t('nav.academy')" /></div></div><anim-stage :draw="lab" :frames="36" ratio="4 / 3" />
    </div></section>

    <section class="band" style="background:#1f5a66;color:#f5eddc"><div class="wrap duo">
      <anim-stage :draw="SETS.flat" ratio="4 / 3" /><div><h2>{{ t('home.createTitle') }}</h2><p class="read q-mt-md">{{ t('home.createText') }}</p><div class="row-wrap"><q-btn no-caps unelevated class="go" to="/storyboard" :label="t('nav.storyboard')" /><q-btn no-caps flat class="alt" to="/character-design" :label="t('nav.design')" /></div></div>
    </div></section>

    <section class="wrap section">
      <h2>{{ t('home.archiveTitle') }}</h2><p class="read q-mt-md">{{ t('home.archiveText') }}</p>
      <div class="nums"><router-link v-for="[k, n, to] in totals" :key="k" :to="to"><b>{{ n }}</b><span>{{ t(`count.${k}`) }}</span></router-link></div>
      <div class="row-wrap q-mt-lg"><q-btn no-caps unelevated class="btn-main" to="/museum" icon="museum" :label="t('nav.museum')" /><q-btn no-caps flat class="btn-line" to="/map" icon="public" :label="t('nav.map')" /><q-btn no-caps flat class="btn-line" to="/quiz" icon="quiz" :label="t('nav.quiz')" /></div>
      <p class="muted q-mt-xl q-mb-none">{{ t('home.rank', { name: L(progress.rank.name), xp: progress.xp }) }} <router-link to="/profile">{{ t('nav.profile') }}</router-link></p>
    </section>
  </div>
</template>

<style scoped>
.hero{position:relative;background:#14163a;color:#f5eddc}
.film :deep(canvas){height:min(78vh,720px);min-height:520px;border-radius:0}
.film :deep(.ctl){max-width:var(--wrap);margin:0 auto;padding:12px var(--gutter) 16px;--accent:#e6bd6a;--accent-ink:#14163a;--ink-2:#c3bfdc;--ink:#f5eddc;--line:rgba(245,237,220,.3);--hot:#ff8a70}
.over{position:absolute;inset:0 0 90px;display:flex;align-items:center;pointer-events:none}
.tx{max-width:560px;pointer-events:auto}
.tx h1{text-shadow:0 2px 26px #14163a}
.tx p{margin:20px 0 26px;max-width:42ch;text-shadow:0 0 14px #14163a,0 0 4px #14163a}
.go{background:#e6bd6a!important;color:#14163a!important;min-height:48px;padding:10px 22px}
.alt{border:1.5px solid #f5eddc;min-height:48px;padding:10px 20px}
.dark{background:#14163a!important;color:#f5eddc!important;min-height:48px;padding:10px 22px}
.onion{position:absolute;right:var(--gutter);top:18px;background:rgba(20,22,58,.75);color:#f5eddc;border-color:rgba(245,237,220,.4)}
.onion[aria-pressed=true]{background:#f5eddc;color:#14163a}
.band{padding-block:clamp(32px,5vw,64px)}
.duo{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(20px,5vw,72px);align-items:center}
.rev{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:20px;margin-top:30px}
.nums a{color:inherit;text-decoration:none;border-top:3px solid var(--accent);padding-top:10px}
.nums b{display:block;font-family:var(--font-display);font-weight:400;font-size:2.6rem;line-height:1}
.nums a:hover span{text-decoration:underline}
@media(max-width:800px){.duo{grid-template-columns:minmax(0,1fr)}.rev>div:first-child{order:0}.over{align-items:flex-start;padding-top:64px;inset:0 0 320px;background:linear-gradient(#14163a 30%,rgba(20,22,58,.72) 62%,transparent)}.tx h1{font-size:2.1rem}.tx p{font-size:1.08rem;margin:12px 0 16px}.film :deep(canvas){height:720px}}
@media(max-width:600px){.day{grid-template-columns:1fr 1fr}}
</style>
