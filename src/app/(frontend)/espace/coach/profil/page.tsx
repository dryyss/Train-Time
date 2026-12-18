import { redirect } from 'next/navigation'

import { cheminEtape } from '@/components/espace/profil/etapes'

/** Le profil se remplit étape par étape : on commence par la première. */
export default function PageProfil() {
  redirect(cheminEtape('identite'))
}
