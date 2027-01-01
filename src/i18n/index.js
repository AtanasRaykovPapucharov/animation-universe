import { createI18n } from 'vue-i18n'
import bg from './bg/index.js'
import en from './en/index.js'

export const LOCALES = ['bg', 'en']
export const i18n = createI18n({
  legacy: false,
  locale: 'bg',
  fallbackLocale: 'en',
  messages: { bg, en }
})
