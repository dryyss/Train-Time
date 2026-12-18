/**
 * Logo de l'administration (écran de connexion). Deux fichiers, un par thème : le bon est affiché
 * par `custom.scss` selon l'attribut `data-theme` posé par Payload.
 * Image simple, sans `next/image` : un SVG n'a pas besoin d'être redimensionné.
 */
export default function Logo() {
  return (
    <span className="tt-logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tt-logo__clair" src="/logo/logo.svg" alt="Train Time" width={188} height={160} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tt-logo__sombre" src="/logo/logo-fond-noir.svg" alt="Train Time" width={188} height={160} />
    </span>
  )
}
