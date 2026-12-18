/**
 * Données structurées JSON-LD dans une balise <script> native.
 * Le caractère « < » est échappé, comme le recommande la documentation de Next.js.
 */
export function JsonLd({ donnees }: { donnees: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, '\\u003c') }}
    />
  )
}
