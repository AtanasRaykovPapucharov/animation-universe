import { defineStore } from 'pinia'
export const useAppStore = defineStore('app', {
  state: () => ({ locale: 'bg', theme: 'dark', onion: true, sound: false }),
  persist: ['locale', 'theme', 'onion', 'sound'],
  actions: {
    toggleLocale() { this.locale = this.locale === 'bg' ? 'en' : 'bg' },
    toggleTheme() { this.theme = this.theme === 'dark' ? 'light' : 'dark' }
  }
})
