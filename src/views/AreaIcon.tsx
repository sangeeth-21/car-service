import { Armchair, CarFront, CircleDot, Cog } from 'lucide-react'
import type { Category } from '../data/parts'

const ICONS = { body: CarFront, cabin: Armchair, engine: Cog, wheels: CircleDot }

export function AreaIcon({ area }: { area: Category }) {
  const Icon = ICONS[area]
  return <span className="blob" data-area={area}><Icon /></span>
}
