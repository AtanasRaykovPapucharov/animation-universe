import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/stores/app'
/** L({bg, en}) → text in the active language. Plain strings (names, original titles) pass through. */
export function useLocalized() {
  const { t } = useI18n()
  const { locale } = storeToRefs(useAppStore())
  const L = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[locale.value] ?? v.en : v ?? '')
  return { t, L, locale }
}
