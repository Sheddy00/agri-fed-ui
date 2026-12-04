import { Sprout } from 'lucide-react'
import { Link } from 'react-router'

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="neon-border grid size-9 place-items-center rounded-xl">
        <Sprout className="size-5 text-pink" />
      </span>
      <span className="leading-tight">
        <span className="text-brand block font-mono text-lg font-bold">agri-fed</span>
        <span className="block text-[11px] text-muted">Fédération agricole</span>
      </span>
    </Link>
  )
}
