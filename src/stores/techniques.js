import { catalogStore } from './catalogFactory'
import { TECHNIQUES } from '@/data/techniques'
export const useTechniquesStore = catalogStore('techniques', TECHNIQUES)
