import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { Lang } from 'quasar'
import langBg from 'quasar/lang/bg.js'
import langEn from 'quasar/lang/en-US.js'
import { i18n } from '@/i18n'
import { useAppStore } from '@/stores/app'

export default defineBoot(({ app, store }) => {
  app.use(i18n)
  const settings = useAppStore(store)
  watch(() => settings.locale, (l) => {
    i18n.global.locale.value = l
    document.documentElement.lang = l
    Lang.set(l === 'bg' ? langBg : langEn)
  }, { immediate: true })
})
