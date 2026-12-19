'use client'

import { useRef, type ReactNode } from 'react'

/** Le menu natif reste utilisable avant hydratation et sans JavaScript. */
export function MenuSite({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null)

  return (
    <nav
      aria-label="Navigation principale"
      className="order-last min-[1180px]:order-none"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menu.current?.open) {
          menu.current.open = false
          menu.current.querySelector('summary')?.focus()
        }
      }}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a') && menu.current) {
          menu.current.open = false
        }
      }}
    >
      <details className="peer group min-[1180px]:hidden" ref={menu}>
        <summary className="grid size-11 list-none place-items-center [&::-webkit-details-marker]:hidden">
          <span className="sr-only">Menu</span>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path className="group-open:hidden" d="M2 5h20M2 12h20M2 19h20" />
            <path className="hidden group-open:block" d="m4 4 16 16M4 20 20 4" />
          </svg>
        </summary>
      </details>
      <ul className="absolute inset-x-0 top-full hidden max-h-[calc(100dvh-var(--entete))] overflow-y-auto bg-noir px-[5.5%] pb-6 peer-open:block min-[1180px]:static min-[1180px]:flex min-[1180px]:max-h-none min-[1180px]:gap-[1.8vw] min-[1180px]:bg-transparent min-[1180px]:p-0 min-[1180px]:peer-open:flex">
        {children}
      </ul>
    </nav>
  )
}
