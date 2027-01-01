import { catalogStore } from './catalogFactory'
import { STUDIOS } from '@/data/studios'
export const useStudiosStore = catalogStore('studios', STUDIOS)
