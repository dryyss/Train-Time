import { cx } from './cx'

/** Trait au dégradé du logo. Décoratif : il ne porte jamais de texte. */
export function TraitDegrade({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx('fond-degrade block h-1.5 w-20 rounded-full', className)} />
}
