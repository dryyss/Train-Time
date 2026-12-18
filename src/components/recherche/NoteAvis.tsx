import { cx } from '@/components/ui/cx'

import { compterAvis, formaterNote } from './libelles'

type Props = { noteMoyenne: number | null; nombreAvis: number; surNoir?: boolean; className?: string }

/** Note moyenne et nombre d'avis, seulement s'il y a de vrais avis. Sinon : « Pas encore d'avis ». */
export function NoteAvis({ noteMoyenne, nombreAvis, surNoir = false, className }: Props) {
  if (nombreAvis <= 0 || noteMoyenne === null) {
    return <p className={cx(surNoir ? 'text-brume' : 'text-gris', className)}>Pas encore d&apos;avis</p>
  }
  return (
    <p className={cx('chiffres', className)}>
      <span className="font-bold">{formaterNote(noteMoyenne)}</span> sur 5{' '}
      <span className={surNoir ? 'text-brume' : 'text-gris'}>({compterAvis(nombreAvis)})</span>
    </p>
  )
}
