import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/inter'
import './style.css'

export const metadata = {
  title: 'Train Time | Ton coach. Ton rythme.',
  description: 'Le coaching sportif à la séance en Île-de-France. Bêta prévue en juin 2027.',
  robots: 'noindex,nofollow',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
