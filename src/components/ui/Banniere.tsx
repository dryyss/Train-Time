import Image from 'next/image'
import type { ReactNode } from 'react'

/** Image d'ambiance, jamais utilisée à la place du portrait d'un professionnel. */
export function Banniere({
  photo,
  children,
}: {
  photo: 'course' | 'court' | 'ring' | 'duo'
  children: ReactNode
}) {
  return (
    <div className="relative isolate overflow-hidden rounded-bloc bg-noir px-6 py-10 text-blanc sm:p-12">
      <Image
        src={`/photos/studio/${photo}.webp`}
        alt=""
        fill
        unoptimized
        className="-z-10 object-cover object-[74%_28%]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/95 via-black/70 to-black/30 sm:to-transparent" />
      <div className="sm:max-w-[65%]">{children}</div>
    </div>
  )
}
