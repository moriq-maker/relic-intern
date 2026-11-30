import { Link } from 'react-router-dom'
import type { Place } from '@/types'
import { SceneImage } from '@/components/common/SceneImage'
import { CATEGORY_LABEL } from '@/lib/domain'

export function SpotCard({ place, className }: { place: Place; className?: string }) {
  return (
    <Link to={`/spots/${place.id}`} className={`group block overflow-hidden rounded-md border bg-card ${className ?? ''}`}>
      <div className="aspect-[16/9] overflow-hidden">
        <SceneImage kind={place.scene} photoUrl={place.photoUrl} alt={place.name} className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
      </div>
      <div className="p-3">
        <p className="text-xs font-bold text-primary">{CATEGORY_LABEL[place.category]}</p>
        <p className="mt-0.5 font-bold leading-snug">{place.name}</p>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{place.description}</p>
      </div>
    </Link>
  )
}
