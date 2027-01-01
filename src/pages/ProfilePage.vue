<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useAchievementStore } from '@/stores/achievement'
import { useQuizStore } from '@/stores/quiz'
import { SCENES } from '@/stores/book'
import { useAcademyStore } from '@/stores/academy'
import { ACHIEVEMENTS, RANKS } from '@/data/achievements'
import { LESSONS } from '@/data/academy'
import { FILMS } from '@/data/films'
import { PRINCIPLES } from '@/data/encyclopedia/principles'
import { localDay } from '@/services/daily'
import { dumpAll, clearAll, save } from '@/services/storage'
import { saveFile } from '@/services/download'
import AnimStage from '@/components/animation/AnimStage.vue'
import { drawMig, runPose } from '@/engine/mig'
import { drawNight } from '@/engine/scene'
const { t, L, locale } = useLocalized()
const $q = useQuasar()
const app = useAppStore(), user = useUserStore(), a = useAchievementStore(), quiz = useQuizStore(), ac = useAcademyStore()
const file = ref(null)
/** One more Mig joins the parade with every rank. */
const parade = computed(() => { const n = a.rankIndex + 1; return (c, w, h, f) => { const { u, ground } = drawNight(c, w, h, (f % 192) / 192, { moon: 0.84 }); for (let i = n - 1; i >= 0; i--) { const q = runPose(f / 16 + i * 0.17); drawMig(c, { ...q, x: w * 0.5 + (i - (n - 1) / 2) * Math.min(120 * u, w * 0.8 / n), y: ground + q.y * u, s: 1.3 * u * (1 - (i % 3) * 0.14) }) } } })
const today = localDay()
const TASKS = [['quiz', 'quiz-', '/quiz'], ['draw', 'draw-', '/storyboard'], ['char', 'char-', '/character-design']]
const progress = computed(() => [['lessons', ac.total, LESSONS.length], ['films', a.count('film'), FILMS.length], ['principles', a.count('principle'), PRINCIPLES.length], ['scenes', a.count('scene'), Object.keys(SCENES).length]])
const date = (s) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(s))
const out = async () => { try { await saveFile(`animation-universe-${today}.json`, JSON.stringify({ app: 'animation-universe', version: 1, data: dumpAll() })); $q.notify({ type: 'positive', message: t('notify.exported') }) } catch { $q.notify({ type: 'negative', message: t('notify.exportFailed') }) } }
const into = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return
  try { const j = JSON.parse(await f.text()); if (j.app !== 'animation-universe' || typeof j.data !== 'object') throw new Error('format'); for (const [k, v] of Object.entries(j.data)) save(k, v); location.reload() } catch { $q.notify({ type: 'negative', message: t('profile.importBad') }) }
}
const reset = () => $q.dialog({ title: t('profile.reset'), message: t('profile.resetText'), cancel: t('common.cancel'), ok: { label: t('common.delete'), color: 'negative' } }).onOk(() => { clearAll(); location.reload() })
</script>

<template>
  <div>
    <div class="top"><anim-stage :draw="parade" :frames="192" ratio="auto" /><div class="wrap"><h1>{{ user.name || t('profile.guest') }}</h1><p class="rk">{{ L(a.rank.name) }}</p></div></div>
    <div class="wrap section">
      <section class="two"><div><h2>{{ t('profile.xp', { n: a.xp }) }}</h2><q-linear-progress :value="a.rankProgress" size="16px" rounded class="q-my-md" :aria-label="t('profile.progress')" /><p>{{ a.nextRank ? t('profile.next', { n: a.nextRank.xp - a.xp, name: L(a.nextRank.name) }) : t('profile.top') }}</p><ol class="rs"><li v-for="(r, i) in RANKS" :key="r.xp" :class="{ ok: i <= a.rankIndex }"><span>{{ L(r.name) }}</span><b>{{ r.xp }}</b></li></ol></div>
        <div class="stack"><h3>{{ t('profile.daily') }}</h3><router-link v-for="[k, p, to] in TASKS" :key="k" :to="to" class="tk"><q-icon :name="a.has('challenge', p + today) ? 'check_circle' : 'radio_button_unchecked'" size="24px" />{{ t(`profile.task.${k}`) }}</router-link><p class="muted">{{ t('profile.streak', { n: a.streak }) }}</p><h3 class="q-mt-lg">{{ t('profile.progress') }}</h3><div v-for="[k, n, all] in progress" :key="k"><div class="spread"><span>{{ t(`profile.p.${k}`) }}</span><b>{{ n }}/{{ all }}</b></div><q-linear-progress :value="n / all" size="8px" rounded :aria-label="t(`profile.p.${k}`)" /></div><p v-if="quiz.played" class="muted">{{ t('quiz.total', { r: quiz.correct, a: quiz.answered }) }}</p></div></section>

      <section class="q-mt-xl"><h2>{{ t('profile.badges', { n: Object.keys(a.unlocked).length, all: ACHIEVEMENTS.length }) }}</h2><div class="grid q-mt-lg" style="--min:250px"><article v-for="x in ACHIEVEMENTS" :key="x.id" class="bd" :class="{ ok: a.unlocked[x.id] }"><q-icon :name="x.icon" size="30px" /><div><b>{{ L(x.name) }}</b><span>{{ L(x.how) }}</span><small v-if="a.unlocked[x.id]">{{ date(a.unlocked[x.id]) }}</small><small v-else>{{ a.count(x.metric) }}/{{ x.goal }}, {{ x.xp }} XP</small></div></article></div></section>

      <section class="q-mt-xl two"><div class="stack"><h2>{{ t('profile.settings') }}</h2><q-input v-model="user.name" outlined maxlength="40" :label="t('profile.name')" /><p class="lb">{{ t('nav.language') }}</p><div class="row-wrap"><button type="button" class="chip" :aria-pressed="app.locale === 'bg'" @click="app.locale = 'bg'">Български</button><button type="button" class="chip" :aria-pressed="app.locale === 'en'" @click="app.locale = 'en'">English</button></div><p class="lb">{{ t('nav.theme') }}</p><div class="row-wrap"><button v-for="k in ['dark', 'light', 'auto']" :key="k" type="button" class="chip" :aria-pressed="app.theme === k" @click="app.theme = k">{{ t(`profile.theme.${k}`) }}</button></div><q-toggle v-model="app.sound" color="deep-orange-4" :label="t('profile.sound')" /><q-toggle v-model="app.onion" color="deep-orange-4" :label="t('home.onion')" /></div>
        <div class="stack"><h2>{{ t('profile.data') }}</h2><p>{{ t('profile.dataText') }}</p><div class="row-wrap"><q-btn no-caps flat class="btn-line" icon="download" :label="t('profile.export')" @click="out" /><q-btn no-caps flat class="btn-line" icon="upload" :label="t('profile.import')" @click="file.click()" /><input ref="file" type="file" accept="application/json" hidden @change="into"></div><q-btn no-caps flat color="negative" icon="delete_outline" :label="t('profile.reset')" @click="reset" /></div></section>
    </div>
  </div>
</template>

<style scoped>
.top{position:relative;height:clamp(280px,40vw,440px);background:#14163a;color:#f5eddc;overflow:hidden}.top :deep(.stage){position:absolute;inset:0}.top :deep(canvas){height:100%;border-radius:0}.top .wrap{position:relative;padding-top:34px}.top h1{text-shadow:0 2px 18px #14163a;overflow-wrap:anywhere}.rk{font-family:var(--font-display);font-size:1.4rem;color:#e6bd6a;margin-top:8px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,6vw,80px);align-items:start}
.rs{list-style:none;padding:0;margin:0}.rs li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);color:var(--ink-2)}.rs .ok{color:var(--ink);font-weight:600}.rs .ok b{color:var(--accent)}
.tk{display:flex;gap:12px;align-items:center;min-height:44px;color:var(--ink);text-decoration:none}.tk:hover{color:var(--accent)}.tk .q-icon{color:var(--accent)}
.bd{display:flex;gap:14px;padding:16px;border-radius:var(--r);border:1.5px solid var(--line);color:var(--ink-2);line-height:1.3}.bd b{display:block;font-family:var(--font-display);font-weight:400;font-size:1.15rem;color:var(--ink)}.bd span{display:block}.bd small{display:block;margin-top:4px;font-size:.9rem}.bd.ok{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.bd.ok b{color:inherit}
.lb{font-weight:600;margin-bottom:0}
@media(max-width:760px){.two{grid-template-columns:minmax(0,1fr)}}
</style>
