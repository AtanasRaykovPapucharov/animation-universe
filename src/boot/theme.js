import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { Dark } from 'quasar'
import { useAppStore } from '@/stores/app'

export default defineBoot(({ store }) => {
  const settings = useAppStore(store)
  watch(() => settings.theme, (t) => Dark.set(t === 'auto' ? 'auto' : t === 'dark'), { immediate: true })
})
