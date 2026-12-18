import { Bouton, Carte, TitreSection } from '@/components/ui'
import type { Coach } from '@/payload-types'

import type { Vocabulaire } from './vocabulaire'

type Props = {
  statut: Coach['statut']
  mots: Vocabulaire
  /** Adresse du dossier du professionnel. */
  cheminDossier: string
}

const TEXTES: Record<Exclude<Coach['statut'], 'verifie'>, { titre: string; texte: string; bouton: string }> = {
  brouillon: {
    titre: "Ton dossier n'est pas encore envoyé",
    texte: 'Complète ton profil, dépose tes pièces, puis envoie ton dossier en vérification.',
    bouton: 'Compléter mon dossier',
  },
  en_attente: {
    titre: 'Ton dossier est en cours de vérification',
    texte: "Tes pièces sont contrôlées à la main. Tu n'as rien d'autre à faire pour l'instant.",
    bouton: 'Voir mon dossier',
  },
  refuse: {
    titre: "Ton dossier n'a pas été validé",
    texte: 'Le motif est indiqué dans ton dossier. Corrige ce qui manque, puis renvoie-le en vérification.',
    bouton: 'Corriger mon dossier',
  },
  suspendu: {
    titre: 'Ta fiche est suspendue',
    texte: 'Ton activité est fermée pour le moment. Écris-nous pour en savoir plus.',
    bouton: 'Voir mon dossier',
  },
}

/** Écran montré à la place de l'activité tant que le professionnel n'est pas vérifié. */
export function EnAttenteVerification({ statut, mots, cheminDossier }: Props) {
  const textes = TEXTES[statut === 'verifie' ? 'en_attente' : statut]
  return (
    <div>
      <TitreSection
        niveau="h1"
        surtitre="Espace professionnel"
        titre="Ton activité s'ouvrira après la vérification"
        intro={`Tes ${mots.seances}, tes revenus, ton compte de paiement, tes avis et ton lien de réservation apparaîtront ici une fois ton dossier vérifié.`}
      />
      <Carte className="mt-8 max-w-3xl">
        <h2 className="text-xl font-bold">{textes.titre}</h2>
        <p className="mt-2 text-gris">{textes.texte}</p>
        <Bouton href={cheminDossier} className="mt-5">
          {textes.bouton}
        </Bouton>
      </Carte>
    </div>
  )
}
