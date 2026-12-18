import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

/**
 * Image de partage par défaut : fond noir, symbole, titre en Archivo, dégradé en trait.
 * Aucun texte sur le dégradé, aucun chiffre. La police et le logo sont lus dans le projet,
 * sans appel à un service extérieur (process.cwd() est la racine du projet Next.js).
 */

export const alt = 'Train Time : le bon coach, au bon créneau, au bon endroit'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const DEGRADE =
  'linear-gradient(100deg, #0ED2E8 0%, #2388FA 22%, #7E25F7 45%, #D31BC3 65%, #E93295 82%, #FF9A3D 100%)'

export default async function ImageDePartage() {
  const [police, symbole] = await Promise.all([
    readFile(join(process.cwd(), 'src/app/(frontend)/_polices/archivo-titre-900-italique.ttf')),
    readFile(join(process.cwd(), 'public/logo/symbole.svg'), 'base64'),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#000000',
          color: '#ffffff',
          padding: 72,
          fontFamily: 'Archivo',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={`data:image/svg+xml;base64,${symbole}`} width={123} height={100} />
          <div style={{ display: 'flex', marginLeft: 24, fontSize: 44 }}>TRAIN TIME</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 82, lineHeight: 1, textTransform: 'uppercase' }}>
            <div style={{ display: 'flex' }}>Le bon coach,</div>
            <div style={{ display: 'flex' }}>au bon créneau,</div>
            <div style={{ display: 'flex' }}>au bon endroit</div>
          </div>
          <div style={{ display: 'flex', marginTop: 36, width: 260, height: 14, borderRadius: 7, backgroundImage: DEGRADE }} />
        </div>
        <div style={{ display: 'flex', fontSize: 24, color: '#b9b7ae', textTransform: 'uppercase' }}>
          Ouverture prévue en Île-de-France en septembre 2027
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Archivo', data: police, style: 'normal', weight: 900 }],
    },
  )
}
