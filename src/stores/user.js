import { defineStore } from 'pinia'
export const useUserStore = defineStore('user', {
  state: () => ({ name: '', joined: new Date().toISOString(), focus: [] }),
  persist: ['name', 'joined', 'focus']
})
