import { rechercherCommunes } from '@/lib/communes'

/**
 * Suggestions de communes pour le champ « Ville » de la recherche : par nom ou par code postal.
 * Le référentiel reste côté serveur (130 Ko) : le navigateur ne reçoit que quelques lignes.
 */
export function GET(requete: Request) {
  const recherche = (new URL(requete.url).searchParams.get('q') ?? '').slice(0, 60)
  const communes = rechercherCommunes(recherche, 8).map((commune) => ({
    code: commune.code,
    nom: commune.nom,
    cp: commune.cp,
  }))
  return Response.json(communes, { headers: { 'Cache-Control': 'public, max-age=3600' } })
}
