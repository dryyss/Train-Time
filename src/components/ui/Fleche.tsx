export function Fleche({ direction = 'diagonale' }: { direction?: 'diagonale' | 'gauche' | 'droite' | 'bas' }) {
  const angles = { diagonale: -45, gauche: 180, droite: 0, bas: 90 }
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      className="shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h18m-7-7 7 7-7 7" transform={`rotate(${angles[direction]} 12 12)`} />
    </svg>
  )
}
