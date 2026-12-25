import { useRef } from 'react'
import { asset } from '../../../core/media/asset'
import { gsap, useGSAP } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { routeMap } from './salud.content'

// The legs and places of the original drawing, on the map's own 1920×1080.
// `from` is the mask's starting offset: -1 draws a path from its end, for the way back.
const legs = [
  { number: 1, path: 'M1424.1 557.6C1162.1 619.6 1080.1 687.6 482.1 707.6', from: 1, stroke: 'var(--color-muted)', opacity: 0.55 },
  { number: 2, path: 'M1410.1 533C1177.9 531.7 664.8 558.6 470.1 677', from: -1, stroke: 'var(--color-muted)', opacity: 1 },
  { number: 3, path: 'M1413.3 513.2C1414.6 500.5 1424.9 474.8 1455.3 473.2', from: 1, stroke: 'white', opacity: 1 },
] as const

const places = [
  { number: 1, x: 433, y: 688, radius: 14, color: 'var(--color-jade)' },
  { number: 2, x: 1440, y: 529, radius: 10, color: 'var(--color-cycle)' },
  { number: 3, x: 1455, y: 473, radius: 14, color: 'var(--color-text)' },
] as const

/** The map and the route share one coordinate system, so they line up at any size. */
export function RouteMap({ step, compact }: { step: number; compact: boolean }) {
  const root = useRef<SVGSVGElement>(null)
  const { reducedMotion } = useStoryScroll()
  const { city, outbound, back } = routeMap.labels

  useGSAP(() => {
    const all = gsap.utils.selector(root)
    for (const { number } of legs) {
      if (number > step) continue
      const animate = number === step && !reducedMotion
      gsap.to(all(`[data-draw="${number}"]`), { strokeDashoffset: 0, duration: animate ? 1.7 : 0, ease: 'power1.inOut' })
      gsap.to(all(`[data-along="${number}"]`), { opacity: 1, duration: animate ? 0.5 : 0 })
      gsap.to(all(`[data-arrive="${number}"]`), { opacity: 1, duration: animate ? 0.45 : 0, delay: animate ? 1.4 : 0 })
    }
  }, { dependencies: [step, reducedMotion] })

  // Phones shrink the map to a third: their labels are set larger and moved clear of the lines.
  return <svg ref={root} className="route-map" viewBox="0 0 1920 1080" role="img" aria-label={`Mapa de la ruta de Arturo. ${city}. ${outbound}. ${back}.`}>
    <defs>
      <filter id="route-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      {legs.map((leg) => <mask key={leg.number} id={`route-leg-${leg.number}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
        <path data-draw={leg.number} d={leg.path} fill="none" stroke="white" strokeWidth="20" pathLength="1" strokeDasharray="1 1" strokeDashoffset={leg.from} />
      </mask>)}
    </defs>
    <image href={asset(routeMap.image)} width="1920" height="1080" />
    {legs.map((leg) => <path key={leg.number} d={leg.path} fill="none" stroke={leg.stroke} strokeOpacity={leg.opacity} strokeWidth={compact ? 9 : 6} strokeLinecap="square" strokeDasharray="12 12" mask={`url(#route-leg-${leg.number})`} />)}
    {places.map((place) => <g key={place.number} data-arrive={place.number} opacity="0">
      <circle cx={place.x} cy={place.y} r={place.radius * 1.8} fill={place.color} opacity="0.4" filter="url(#route-glow)" />
      <circle cx={place.x} cy={place.y} r={place.radius} fill={place.color} />
    </g>)}
    <g className="route-label">
      <text data-along="1" opacity="0" transform={`translate(606 ${compact ? 752 : 725}) rotate(-4.1)`} fontSize={compact ? 34 : 19}>{outbound}</text>
      <text data-arrive="1" opacity="0" x={compact ? 270 : 284} y={compact ? 778 : 762} fontSize={compact ? 48 : 32} fill="var(--color-text)">{city}</text>
      <text data-arrive="2" opacity="0" transform={compact ? 'translate(1390 498) rotate(-4)' : 'translate(1055 522) rotate(-4)'} textAnchor={compact ? 'end' : 'start'} fontSize={compact ? 34 : 19}>{back}</text>
    </g>
  </svg>
}
