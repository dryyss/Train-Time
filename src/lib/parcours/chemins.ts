import { urlDuSite } from '@/lib/env'

/** Adresses des écrans du parcours, relatives au site. */
export const CHEMINS_PARCOURS = {
  reservationEleve: (reservationId: string) => `/espace/reservations/${reservationId}`,
  seancePro: (reservationId: string) => `/espace/pro/seances/${reservationId}`,
  espacePro: '/espace/pro',
  dossierPro: '/espace/coach',
  paiementsPro: '/espace/pro/paiements',
} as const

export const absolue = (chemin: string): string => `${urlDuSite()}${chemin}`
