<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
import { useCharacterDesignStore } from '@/stores/characterDesign'
import { useAchievementStore } from '@/stores/achievement'
import { OPTIONS, EXPRESSIONS, POSES, VIEWS } from '@/engine/figure'
import { CHARACTER_BRIEFS } from '@/data/discover'
import { characterSheet } from '@/services/exporters'
import { saveFile, safeName } from '@/services/download'
import { localDay } from '@/services/daily'
import FigureView from '@/components/characters/FigureView.vue'
import RecordCard from '@/components/common/RecordCard.vue'
const { t, L } = useLocalized()
const $q = useQuasar()
const st = useCharacterDesignStore()
const d = computed(() => st.draft)
const tab = ref('figure'), tools = ref('form'), err = ref(''), busy = ref(false), pose = ref('stand'), view = ref('front'), expr = ref('neutral'), shadow = ref(false)
const PALETTES = [['#f0c9a0', '#4a2f80', '#f2755c', '#26262f', '#e6bd6a'], ['#8d5a3c', '#1f5a66', '#e6bd6a', '#1b1420', '#f5eddc'], ['#b9d8c2', '#26262f', '#e85d75', '#14163a', '#f6d365'], ['#f7e1c6', '#c4432b', '#14163a', '#5a2a1a', '#8fd0d6'], ['#c9b8f2', '#14163a', '#9bd08f', '#3a2468', '#f2755c'], ['#5b6b8c', '#f5eddc', '#f2755c', '#14163a', '#e6bd6a']]
const usePal = (p) => ['skin', 'main', 'accent', 'dark', 'extra'].forEach((k, i) => { d.value[k] = p[i] })
const any = (a) => a[Math.floor(Math.random() * a.length)]
const dice = () => { for (const k of Object.keys(OPTIONS)) d.value[k] = any(OPTIONS[k]); d.value.heads = +(2 + Math.random() * 5).toFixed(1); d.value.headSize = +(0.85 + Math.random() * 0.4).toFixed(2); d.value.width = +(0.7 + Math.random() * 0.8).toFixed(2); usePal(any(PALETTES)) }
const brief = ref(L(any(CHARACTER_BRIEFS)))
const keep = () => {
  if (d.value.name.trim().length < 2) { err.value = t('design.nameRule'); tools.value = 'story'; $q.notify({ type: 'warning', message: t('design.nameRule') }); return }
  st.save(); useAchievementStore().record('challenge', 'char-' + localDay(), 10); $q.notify({ type: 'positive', message: t('notify.charSaved', { name: d.value.name }) })
}
const sheet = async () => { busy.value = true; try { await saveFile(`${safeName(d.value.name)}.png`, await characterSheet(d.value, t)); $q.notify({ type: 'positive', message: t('notify.exported') }) } catch { $q.notify({ type: 'negative', message: t('notify.exportFailed') }) } finally { busy.value = false } }
const fresh = () => $q.dialog({ title: t('design.newTitle'), message: t('design.newText'), cancel: t('common.cancel'), ok: t('design.new') }).onOk(() => st.reset())
const del = (c) => $q.dialog({ title: t('board.deleteTitle', { name: c.name }), message: t('common.cantUndo'), cancel: t('common.cancel'), ok: { label: t('common.delete'), color: 'negative' } }).onOk(() => st.remove(c.id))
const INSPIRE = ['character:carl', 'character:scar', 'character:totoro', 'character:gromit', 'character:daisy', 'character:motoko']
</script>

<template>
  <div class="wrap section">
    <div class="spread"><div><h1>{{ t('design.title') }}</h1><p class="read q-mt-md q-mb-none">{{ t('design.lead') }}</p></div><div class="row-wrap"><q-btn no-caps unelevated class="btn-main" icon="save" :label="t('design.save')" @click="keep" /><q-btn no-caps flat class="btn-line" icon="download" :loading="busy" :label="t('design.export')" @click="sheet" /><q-btn flat round icon="note_add" :aria-label="t('design.new')" @click="fresh"><q-tooltip>{{ t('design.new') }}</q-tooltip></q-btn></div></div>

    <div class="ws">
      <section class="paper">
        <div class="row-wrap tb" role="group"><button v-for="k in ['figure', 'turn', 'faces', 'poses', 'shadow']" :key="k" type="button" class="chip" :aria-pressed="tab === k" @click="tab = k">{{ t(`design.tab.${k}`) }}</button></div>
        <template v-if="tab === 'figure'"><div class="big"><figure-view :design="d" :view="view" :pose="pose" :expression="expr" :silhouette="shadow" /></div>
          <div class="ctl"><q-select v-model="view" outlined dense emit-value map-options :options="VIEWS.map((v) => ({ value: v, label: t(`design.view.${v}`) }))" :label="t('design.viewL')" /><q-select v-model="pose" outlined dense emit-value map-options :options="Object.keys(POSES).map((v) => ({ value: v, label: t(`design.pose.${v}`) }))" :label="t('design.poseL')" /><q-select v-model="expr" outlined dense emit-value map-options :options="Object.keys(EXPRESSIONS).map((v) => ({ value: v, label: t(`design.expr.${v}`) }))" :label="t('design.exprL')" /></div></template>
        <div v-else-if="tab === 'turn'" class="row4"><figure v-for="v in VIEWS" :key="v"><figure-view :design="d" :view="v" /><figcaption>{{ t(`design.view.${v}`) }}</figcaption></figure></div>
        <div v-else-if="tab === 'faces'" class="row4"><figure v-for="(x, k) in EXPRESSIONS" :key="k"><figure-view :design="d" :expression="k" face /><figcaption>{{ t(`design.expr.${k}`) }}</figcaption></figure></div>
        <div v-else-if="tab === 'poses'" class="row3"><figure v-for="(x, k) in POSES" :key="k"><figure-view :design="d" :pose="k" view="quarter" :expression="k === 'think' ? 'sly' : 'joy'" /><figcaption>{{ t(`design.pose.${k}`) }}</figcaption></figure></div>
        <div v-else class="row3"><figure v-for="k in ['stand', 'hero', 'run']" :key="k"><figure-view :design="d" :pose="k" silhouette /><figcaption>{{ t(`design.pose.${k}`) }}</figcaption></figure><p class="hint">{{ t('design.shadowHint') }}</p></div>
      </section>

      <section class="tools">
        <q-tabs v-model="tools" no-caps align="left" dense><q-tab name="form" :label="t('design.form')" /><q-tab name="colour" :label="t('design.colour')" /><q-tab name="story" :label="t('design.story')" /></q-tabs>
        <div v-if="tools === 'form'" class="stack q-pt-md">
          <div v-for="(list, k) in OPTIONS" :key="k"><p class="lbl">{{ t(`design.${k}`) }}</p><div class="row-wrap"><button v-for="v in list" :key="v" type="button" class="chip" :aria-pressed="d[k] === v" @click="d[k] = v">{{ t(`design.opt.${v}`) }}</button></div><p v-if="k === 'shape'" class="small muted q-mt-xs q-mb-none">{{ t(`shapeRead.${d.shape}`) }}</p></div>
          <div v-for="[k, a, z, s] in [['heads', 2, 8, 0.1], ['headSize', 0.7, 1.4, 0.05], ['width', 0.5, 1.7, 0.05]]" :key="k"><p class="lbl">{{ t(`design.${k}`) }}: {{ d[k] }}</p><q-slider v-model="d[k]" :min="a" :max="z" :step="s" color="deep-orange-4" :aria-label="t(`design.${k}`)" /></div>
          <q-btn no-caps flat class="btn-line" icon="casino" :label="t('design.dice')" @click="dice" />
        </div>
        <div v-else-if="tools === 'colour'" class="stack q-pt-md"><div><p class="lbl">{{ t('design.palettes') }}</p><div class="row-wrap"><button v-for="(p, i) in PALETTES" :key="i" type="button" class="pal" :aria-label="t('design.palette', { n: i + 1 })" @click="usePal(p)"><i v-for="c in p" :key="c" :style="{ background: c }" /></button></div></div><label v-for="k in ['skin', 'main', 'accent', 'dark', 'extra']" :key="k" class="cl"><input v-model="d[k]" type="color"><span>{{ t(`design.col.${k}`) }}</span><code>{{ d[k] }}</code></label><p class="small muted">{{ t('design.colourHint') }}</p></div>
        <div v-else class="stack q-pt-md"><q-input v-model="d.name" outlined maxlength="40" :label="t('design.name')" :error="!!err" :error-message="err" @update:model-value="err = ''" /><q-input v-model="d.role" outlined maxlength="80" :label="t('design.role')" /><q-input v-model="d.personality" outlined autogrow maxlength="300" :label="t('design.personality')" :hint="t('design.personalityHint')" /><q-input v-model="d.want" outlined autogrow maxlength="200" :label="t('design.want')" /><q-input v-model="d.flaw" outlined autogrow maxlength="200" :label="t('design.flaw')" /><q-input v-model="d.backstory" outlined autogrow maxlength="900" :label="t('design.backstory')" /><q-input v-model="d.costumeNote" outlined autogrow maxlength="300" :label="t('design.costumeNote')" /></div>
      </section>
    </div>

    <section class="panel q-mt-xl"><h3>{{ t('design.challenge') }}</h3><p class="read q-my-md">{{ brief }}</p><div class="row-wrap"><q-btn no-caps flat class="btn-line" icon="casino" :label="t('board.another')" @click="brief = L(any(CHARACTER_BRIEFS))" /><q-btn no-caps unelevated class="btn-main" :label="t('design.take')" @click="d.role = brief; tools = 'story'" /></div></section>
    <section class="q-mt-xl"><h2>{{ t('design.mine') }}</h2><div v-if="st.saved.length" class="grid q-mt-lg" style="--min:180px"><article v-for="c in st.saved" :key="c.id" class="panel"><button type="button" class="tile" @click="st.open(c.id)"><div class="sm"><figure-view :design="c" /></div><h3>{{ c.name }}</h3><p class="muted small">{{ c.role }}</p></button><q-btn flat dense no-caps icon="delete_outline" :label="t('common.delete')" @click="del(c)" /></article></div><p v-else class="muted q-mt-md">{{ t('design.empty') }}</p></section>
    <section class="q-mt-xl"><h2>{{ t('design.inspire') }}</h2><p class="q-mt-md">{{ t('design.inspireText') }}</p><div class="grid" style="--min:160px"><record-card v-for="k in INSPIRE" :key="k" :ref-key="k" /></div></section>
  </div>
</template>

<style scoped>
.ws{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(16px,3vw,40px);margin-top:28px;align-items:start}
.paper{background:#fffdf7;color:#1a1c40;border-radius:var(--r);padding:16px;--ink:#1a1c40;--ink-2:#55527a;--line:rgba(26,28,64,.3);--accent:#4a2f80;--accent-ink:#fff;--panel:#fffdf7;position:sticky;top:80px}
.big{height:clamp(320px,52vh,560px)}.ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.row4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.row3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}figure{margin:0;text-align:center}.hint{grid-column:1/-1;margin:0}
.tb{margin-bottom:12px}.lbl{margin:0 0 6px;font-weight:600}
.cl{display:flex;align-items:center;gap:14px;min-height:46px}.cl input{width:56px;height:42px;padding:0;border:1px solid var(--line);border-radius:var(--r);background:none}.cl code{margin-inline-start:auto;font-family:var(--font-ui);color:var(--ink-2)}
.pal{display:flex;border:2px solid var(--line);border-radius:var(--r);overflow:hidden;padding:0;cursor:pointer}.pal i{width:24px;height:40px}.pal:hover{border-color:var(--accent)}
.sm{height:190px;background:#fffdf7;border-radius:4px;margin-bottom:10px}
@media(max-width:860px){.ws{grid-template-columns:minmax(0,1fr)}.paper{position:static}.row4{grid-template-columns:repeat(2,minmax(0,1fr))}.ctl{grid-template-columns:minmax(0,1fr)}}
</style>
