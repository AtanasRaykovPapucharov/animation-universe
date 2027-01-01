import { catalogStore } from './catalogFactory'
import { FILMS } from '@/data/films'
export const useFilmsStore = catalogStore('films', FILMS)
