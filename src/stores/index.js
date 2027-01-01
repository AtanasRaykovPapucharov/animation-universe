import { defineStore as quasarStore } from '#q-app'
import { createPinia } from 'pinia'
import { Notify } from 'quasar'
import { load, save } from '@/services/storage'
import { i18n } from '@/i18n'

/** Any store can declare `persist: ['a', 'b']`; those keys are restored on start and saved on change. */
function persistPlugin({ store, options }) {
  const keys = options.persist
  if (!keys) return
  const saved = load(store.$id)
  if (saved) store.$patch(Object.fromEntries(keys.filter((k) => saved[k] !== undefined).map((k) => [k, saved[k]])))
  let warned = false
  store.$subscribe((_, state) => {
    const ok = save(store.$id, Object.fromEntries(keys.map((k) => [k, state[k]])))
    if (!ok && !warned) { warned = true; Notify.create({ type: 'negative', message: i18n.global.t('notify.storageFull') }) }
    if (ok) warned = false
  }, { detached: true })
}

export default quasarStore(() => {
  const pinia = createPinia()
  pinia.use(persistPlugin)
  return pinia
})
