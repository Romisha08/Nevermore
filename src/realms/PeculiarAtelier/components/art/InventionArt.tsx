import { HUB_INK as I } from '../../content/palette'
import { BASES, COMPONENTS, SNAP_POINTS, known } from '../../content/parts'
import type { BaseId, ComponentId, SnapPoint } from '../../content/parts'
import { decodeParts, project } from '../../challenges/ImpossibleInvention/rules'

// The invention's pictures (design §6.13): three bases and nine friendly components, drawn in a
// 200×200 box around the base's centre. Used by the workbench, the shelf and the floating
// invention in the hub. Decorative (aria-hidden): every control that shows one carries words.

/** How far from the centre a snap point's part sits. */
export const REACH = 60

export interface InventionArtProps {
  base: string
  parts: Partial<Record<SnapPoint, string>>
  /** Quarter turns of the turntable. */
  turn?: number
  /** Propellers spin, gears turn, the rocket flames and crystals glow (not under Still). */
  active?: boolean
}

/** The id if it is a component, otherwise null (an unknown id from a damaged save is skipped). */
function component(id: string | undefined): ComponentId | null {
  return COMPONENTS.some((c) => c.id === id) ? (id as ComponentId) : null
}

export function InventionArt({ base, parts, turn = 0, active = false }: InventionArtProps) {
  const b = known(BASES, base) as BaseId
  const placed = SNAP_POINTS.flatMap((snap) => {
    const part = component(parts[snap])
    if (!part) return []
    const p = project(snap, turn)
    // Front and back parts sit on the base's face, a little low or high.
    const dx = p.x * REACH
    const dy = p.y * REACH + (Math.abs(p.x) < 0.5 && p.y === 0 ? (p.z > 0 ? 14 : -18) : 0)
    const rotate = Math.abs(p.x) >= 0.5 ? (p.x > 0 ? 90 : -90) : p.y < 0 ? 0 : p.y > 0 ? 180 : 0
    return [{ snap, part, behind: p.behind, dx, dy, rotate, scale: p.scale * (p.z !== 0 && Math.abs(p.x) < 0.5 ? 0.72 : 1) }]
  })
  const draw = (behind: boolean) =>
    placed
      .filter((p) => p.behind === behind)
      .map((p) => (
        <g key={p.snap} data-part={p.part} data-snap={p.snap} transform={`translate(${String(100 + p.dx)} ${String(100 + p.dy)}) rotate(${String(p.rotate)}) scale(${String(p.scale)})`} opacity={behind ? 0.6 : 1}>
          <Component id={p.part} active={active} />
        </g>
      ))
  return (
    <g data-invention-art={b}>
      {draw(true)}
      <Base id={b} />
      {draw(false)}
    </g>
  )
}

function Base({ id }: { id: BaseId }) {
  if (id === 'basket')
    return (
      <g data-base="basket">
        <path d="M60 86 H140 L130 136 C128 144 72 144 70 136 Z" fill={I.woodLight} stroke={I.woodDark} strokeWidth="3" />
        {[96, 108, 120].map((y) => (
          <path key={y} d={`M${String(62 + (y - 86) * 0.2)} ${String(y)} H${String(138 - (y - 86) * 0.2)}`} stroke={I.wood} strokeWidth="3" />
        ))}
        {[78, 92, 108, 122].map((x) => (
          <path key={x} d={`M${String(x)} 88 V138`} stroke={I.wood} strokeWidth="2.5" opacity="0.8" />
        ))}
        <path d="M58 84 H142" stroke={I.woodDark} strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  if (id === 'barrel')
    return (
      <g data-base="barrel">
        <path d="M68 64 C60 84 60 118 68 138 H132 C140 118 140 84 132 64 Z" fill={I.wood} stroke={I.woodDark} strokeWidth="3" />
        <path d="M64 78 H136 M62 100 H138 M64 122 H136" stroke={I.copper} strokeWidth="5" />
        <path d="M88 66 V136 M112 66 V136" stroke={I.woodDark} strokeWidth="1.5" opacity="0.6" />
        <ellipse cx="100" cy="64" rx="32" ry="6" fill={I.woodLight} stroke={I.woodDark} strokeWidth="2" />
      </g>
    )
  return (
    <g data-base="body">
      <rect x="64" y="66" width="72" height="70" rx="24" fill={I.glass} stroke={I.plum} strokeWidth="3" />
      <rect x="76" y="80" width="48" height="30" rx="12" fill={I.violetDeep} />
      <circle cx="90" cy="94" r="5" fill={I.amberLight} />
      <circle cx="110" cy="94" r="5" fill={I.amberLight} />
      <path d="M90 118 Q100 126 110 118" fill="none" stroke={I.plum} strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="62" r="5" fill={I.copper} />
    </g>
  )
}

/** One component, drawn pointing up from its snap point at the origin. */
function Component({ id, active }: { id: ComponentId; active: boolean }) {
  switch (id) {
    case 'wings':
      return (
        <g className={active ? 'animate-realm-wing-flap' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d="M0 0 C-26 -6 -40 -30 -34 -42 C-20 -36 -8 -22 0 0 Z" fill={I.cream} stroke={I.dusk} strokeWidth="2" />
          <path d="M0 0 C26 -6 40 -30 34 -42 C20 -36 8 -22 0 0 Z" fill={I.cream} stroke={I.dusk} strokeWidth="2" />
          <path d="M-8 -6 C-18 -14 -24 -24 -26 -32 M8 -6 C18 -14 24 -24 26 -32" fill="none" stroke={I.glass} strokeWidth="1.5" />
        </g>
      )
    case 'wheels':
      return (
        <g>
          <path d="M-16 -2 V-14 M16 -2 V-14" stroke={I.copperDark} strokeWidth="4" />
          {[-16, 16].map((x) => (
            <g key={x} transform={`translate(${String(x)} -18)`}>
              <g className={active ? 'animate-realm-gear-run' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
                <circle r="12" fill={I.woodDark} stroke={I.copper} strokeWidth="3" />
                <path d="M-9 0 H9 M0 -9 V9" stroke={I.copper} strokeWidth="2" />
              </g>
            </g>
          ))}
        </g>
      )
    case 'propeller':
      return (
        <g>
          <path d="M0 0 V-16" stroke={I.copperDark} strokeWidth="4" />
          <g transform="translate(0 -20)">
            <g className={active ? 'animate-realm-propeller' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
              <path d="M0 0 C-10 -4 -28 -4 -32 0 C-28 4 -10 4 0 0 C10 -4 28 -4 32 0 C28 4 10 4 0 0 Z" fill={I.cream} stroke={I.copper} strokeWidth="2" />
            </g>
            <circle r="4" fill={I.copper} />
          </g>
        </g>
      )
    case 'balloon':
      return (
        <g>
          <path d="M0 0 C-4 -10 4 -16 0 -24" fill="none" stroke={I.cream} strokeWidth="1.5" />
          <ellipse cx="0" cy="-42" rx="16" ry="20" fill={I.rose} stroke={I.plum} strokeWidth="2" />
          <path d="M-6 -50 C-4 -56 2 -58 6 -56" fill="none" stroke={I.cream} strokeWidth="2" opacity="0.7" />
        </g>
      )
    case 'gears':
      return (
        <g transform="translate(0 -18)">
          <g className={active ? 'animate-realm-gear-run' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
            <path d="M-4 -18 H4 L5 -13 L10 -11 L14 -15 L19 -9 L15 -5 L17 0 L22 1 V8 L17 9 L15 14 L19 18 L13 23 L9 19 L4 21 L3 26 H-4 L-5 21 L-10 19 L-14 23 L-19 17 L-15 13 L-17 8 L-22 7 V0 L-17 -1 L-15 -6 L-19 -10 L-13 -15 L-9 -11 L-5 -13 Z" transform="translate(0 -4)" fill={I.copper} stroke={I.copperDark} strokeWidth="2" />
            <circle r="6" fill={I.woodDark} />
          </g>
        </g>
      )
    case 'spring':
      return (
        <g>
          <path d="M0 0 L-12 -6 L12 -12 L-12 -18 L12 -24 L-12 -30 L12 -36 L0 -40" fill="none" stroke={I.moon} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          <rect x="-12" y="-46" width="24" height="7" rx="3" fill={I.copper} />
        </g>
      )
    case 'rocket':
      return (
        <g>
          {active ? <path d="M-6 0 C-4 10 0 16 0 16 C0 16 4 10 6 0 Z" fill={I.amberLight} className="animate-realm-flame" style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }} /> : null}
          <path d="M-9 0 V-30 C-9 -42 0 -50 0 -50 C0 -50 9 -42 9 -30 V0 Z" fill={I.cream} stroke={I.plum} strokeWidth="2" />
          <circle cx="0" cy="-28" r="4.5" fill={I.glass} stroke={I.plum} strokeWidth="1.5" />
          <path d="M-9 -8 L-16 2 H-9 Z M9 -8 L16 2 H9 Z" fill={I.copper} />
        </g>
      )
    case 'carrier':
      return (
        <g>
          <path d="M-14 0 V-6 M14 0 V-6" stroke={I.copperDark} strokeWidth="2.5" />
          {/* A tiny friendly passenger peeks out */}
          <circle cx="0" cy="-22" r="9" fill={I.rose} />
          <circle cx="-3" cy="-23" r="1.6" fill={I.night} />
          <circle cx="3" cy="-23" r="1.6" fill={I.night} />
          <path d="M-3 -19 Q0 -17 3 -19" fill="none" stroke={I.night} strokeWidth="1.2" />
          <path d="M-18 -16 H18 L14 -4 H-14 Z" fill={I.woodLight} stroke={I.woodDark} strokeWidth="2" />
        </g>
      )
    case 'crystal':
      return (
        <g>
          {active ? <circle cx="0" cy="-24" r="22" fill={I.glow} opacity="0.35" className="animate-glow-pulse" /> : null}
          <path d="M0 -4 L-12 -20 L-6 -40 H6 L12 -20 Z" fill={I.glass} stroke={I.purple} strokeWidth="2" />
          <path d="M-12 -20 H12 M0 -4 L-6 -40 M0 -4 L6 -40" stroke={I.purple} strokeWidth="1" opacity="0.6" />
        </g>
      )
  }
}

/** A component's picture for its choice button, so a child who cannot read yet can choose. */
export function PartIcon({ id, size = 40 }: { id: ComponentId; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="-42 -64 84 84">
      <Component id={id} active={false} />
    </svg>
  )
}

/** A base's picture for its choice button. */
export function BaseIcon({ id, size = 40 }: { id: BaseId; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="52 54 96 96">
      <Base id={id} />
    </svg>
  )
}

/** A small, still invention for the shelf and the hub. */
export function InventionThumb({ base, parts, size = 64 }: { base: string; parts: readonly string[]; size?: number }) {
  const placed = decodeParts(parts)
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 200 200" className="overflow-visible">
      <InventionArt base={base} parts={placed} />
    </svg>
  )
}
