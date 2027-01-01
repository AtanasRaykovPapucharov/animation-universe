<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { useAppStore } from '@/stores/app'
import { useAchievementStore } from '@/stores/achievement'
import { NAV } from './navigation'
import SearchDialog from '@/components/common/SearchDialog.vue'

const { t, L } = useLocalized()
const app = useAppStore()
const progress = useAchievementStore()
const route = useRoute()
const drawer = ref(false)
const searching = ref(false)
watch(() => route.path, () => { drawer.value = false; searching.value = false })
const active = (g) => g.items.some((i) => route.path.startsWith(i.to))
const onKey = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searching.value = true }
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); searching.value = true }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <q-layout view="hHh lpR fff">
    <a class="skip" href="#main" @click.prevent="$refs.main.focus()">{{ t('nav.skip') }}</a>
    <q-header class="bar">
      <div class="wrap bar-in">
        <router-link to="/" class="brand" :aria-label="t('app.name')">
          <svg viewBox="0 0 74 18" width="74" height="18" aria-hidden="true"><rect x="0" y="4" width="20" height="10" rx="5" /><circle cx="37" cy="9" r="8" /><rect x="54" y="4" width="20" height="10" rx="5" /></svg>
          <span>{{ t('app.name') }}</span>
        </router-link>
        <nav class="gt-sm menus" :aria-label="t('nav.main')">
          <q-btn v-for="g in NAV" :key="g.key" flat no-caps dense :class="{ on: active(g) }" :label="t(`nav.${g.key}`)">
            <q-menu anchor="bottom left" self="top left" :offset="[0, 8]" transition-duration="120">
              <q-list style="min-width: 290px">
                <q-item v-for="i in g.items" :key="i.to" v-close-popup clickable :to="i.to" active-class="here">
                  <q-item-section avatar><q-icon :name="i.icon" /></q-item-section>
                  <q-item-section><q-item-label>{{ t(`nav.${i.key}`) }}</q-item-label><q-item-label caption class="muted">{{ t(`nav.${i.key}Hint`) }}</q-item-label></q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </nav>
        <q-space />
        <q-btn flat round icon="search" :aria-label="t('nav.search')" @click="searching = true"><q-tooltip>{{ t('nav.search') }} (Ctrl K)</q-tooltip></q-btn>
        <q-btn flat round class="gt-xs" :icon="app.theme === 'dark' ? 'light_mode' : 'dark_mode'" :aria-label="t('nav.theme')" @click="app.toggleTheme()"><q-tooltip>{{ t('nav.theme') }}</q-tooltip></q-btn>
        <q-btn flat dense no-caps class="lang" :label="app.locale === 'bg' ? 'EN' : 'БГ'" :aria-label="t('nav.language')" @click="app.toggleLocale()" />
        <router-link to="/profile" class="rank gt-xs" :aria-label="t('nav.profile')">
          <q-circular-progress show-value :value="progress.rankProgress * 100" size="38px" :thickness="0.16" color="amber-4" track-color="transparent"><q-icon name="person" size="20px" /></q-circular-progress>
          <q-tooltip>{{ L(progress.rank.name) }}, {{ progress.xp }} XP</q-tooltip>
        </router-link>
        <q-btn flat round class="lt-md" icon="menu" :aria-label="t('nav.menu')" @click="drawer = !drawer" />
      </div>
    </q-header>

    <q-drawer v-model="drawer" side="right" overlay behavior="mobile" :width="310" class="side">
      <q-scroll-area class="fit">
        <q-list padding>
          <q-item clickable to="/" exact><q-item-section avatar><q-icon name="home" /></q-item-section><q-item-section>{{ t('nav.home') }}</q-item-section></q-item>
          <template v-for="g in NAV" :key="g.key">
            <q-item-label header class="muted">{{ t(`nav.${g.key}`) }}</q-item-label>
            <q-item v-for="i in g.items" :key="i.to" clickable :to="i.to" active-class="here"><q-item-section avatar><q-icon :name="i.icon" /></q-item-section><q-item-section>{{ t(`nav.${i.key}`) }}</q-item-section></q-item>
          </template>
          <q-separator spaced />
          <q-item clickable to="/profile"><q-item-section avatar><q-icon name="person" /></q-item-section><q-item-section>{{ t('nav.profile') }}</q-item-section></q-item>
          <q-item clickable @click="app.toggleTheme()"><q-item-section avatar><q-icon name="contrast" /></q-item-section><q-item-section>{{ t('nav.theme') }}</q-item-section></q-item>
        </q-list>
      </q-scroll-area>
    </q-drawer>

    <q-page-container>
      <router-view v-slot="{ Component, route: r }">
        <main id="main" ref="main" tabindex="-1" class="page"><transition name="splice"><component :is="Component" :key="r.matched[1]?.path + (/films|series|characters|studios|animators|academy/.test(r.path) ? r.path : '')" /></transition></main>
      </router-view>
      <footer class="foot">
        <div class="wrap">
          <div class="cols">
            <div v-for="g in NAV" :key="g.key"><h4>{{ t(`nav.${g.key}`) }}</h4><router-link v-for="i in g.items" :key="i.to" :to="i.to">{{ t(`nav.${i.key}`) }}</router-link></div>
          </div>
          <p class="small">{{ t('app.rights') }}</p>
        </div>
      </footer>
    </q-page-container>
    <search-dialog v-model="searching" />
  </q-layout>
</template>

<style scoped>
.skip{position:absolute;left:-999px;z-index:9999;background:var(--accent);color:var(--accent-ink);padding:10px 16px}
.skip:focus{left:12px;top:12px}
.bar{background:#14163a!important;color:#f5eddc}
.bar-in{display:flex;align-items:center;gap:4px;height:64px;flex-wrap:nowrap!important}
.brand{display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none;font-family:var(--font-display);font-size:1.12rem;line-height:1.1;margin-right:14px}
.brand svg{fill:#e6bd6a;flex:none}
.menus{display:flex;gap:2px}
.menus .q-btn{font-size:1rem;font-weight:600;padding:8px 12px}
.menus .on{color:#e6bd6a}
.lang{font-weight:700;min-width:44px;min-height:44px}
.rank{color:inherit;margin-left:6px;display:inline-flex}
.here{color:var(--accent);font-weight:700}
.page{outline:none;min-height:70vh}
.foot{background:#0e1030;color:#c3bfdc;padding:48px 0 28px;margin-top:0}
.foot h4{color:#f5eddc;margin-bottom:10px}
.foot a{display:block;color:#c3bfdc;text-decoration:none;padding:5px 0}
.foot a:hover{color:#e6bd6a}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:28px;margin-bottom:32px}
@media(max-width:480px){.brand svg{width:46px}.brand span{font-size:1rem}}
</style>
<style>.side{background:var(--panel)!important;color:var(--ink)}</style>
