import { catalogStore } from './catalogFactory'
import { ANIMATORS } from '@/data/animators'
export const useAnimatorsStore = catalogStore('animators', ANIMATORS)
