import type { ReactNode } from 'react'

import { artIds, f, seeded } from './artIds'
import type { ArtInks } from './inks'

/** A window, in fractions of the wall (x, w across; y, h down from the eaves). */
export interface HouseWindow {
  x: number
  y: number
  w: number
  h: number
  lit?: boolean
  arch?: boolean
  shutters?: boolean
  /** A window box of flowers under the sill. */
  box?: boolean
}

export interface VictorianHouseProps {
  /** Left edge and ground line, in the parent's units; wall width and height up to the eaves. */
  x: number
  base: number
  w: number
  h: number
  roof?: 'gable' | 'steep' | 'hip' | 'mansard'
  /** Roof height above the eaves (default: about half the width). */
  roofH?: number
  /** A storybook lean, in degrees (keep within ±4). */
  lean?: number
  inks: ArtInks
  prefix: string
  /** Half-timber framing on the upper storey. */
  timber?: boolean
  windows: readonly HouseWindow[]
  door?: { x: number; w: number; open?: boolean; lit?: boolean }
  /** Chimney positions, as fractions of the width. */
  chimneys?: readonly number[]
  dormer?: { x: number; lit?: boolean }
  balcony?: { y: number; x0: number; x1: number }
  ivy?: 'left' | 'right'
  /** A hanging shop sign on an iron bracket. */
  sign?: 'left' | 'right'
  /** Flower colours for window boxes. */
  blooms?: readonly string[]
  /** Adds data-<windowTag>="lit|dark" on each window, for tests. */
  windowTag?: string
  /** Lit windows' glows breathe softly (a CSS loop; off under Still scene). */
  breathe?: boolean
  /** Draws a window's pane instead of the plain lit or dark fill (the entrance animates them). */
  renderPane?: (index: number, d: string) => ReactNode
  seed?: number
  children?: ReactNode
}

/**
 * A crooked Victorian village house (design §5.6): a stone foundation, plastered walls with
 * half-timber framing, a fish-scale shingle roof with carved barge boards and a finial, brick
 * chimneys, framed and shuttered windows with sills and flower boxes, an arched plank door with a
 * fanlight, dormers, iron balconies, signs and climbing ivy. Decorative; the shell owns all controls.
 */
export function VictorianHouse(props: VictorianHouseProps) {
  const { x, base, w, h, roof = 'gable', lean = 0, inks: k, prefix, timber = false, windows, door, chimneys = [], dormer, balcony, ivy, sign, blooms = [], windowTag, breathe = false, renderPane, seed = 1, children } = props
  const id = artIds(prefix)
  const roofH = props.roofH ?? (roof === 'steep' ? w * 0.85 : roof === 'mansard' ? w * 0.42 : w * 0.55)
  const top = base - h
  const footH = Math.min(h * 0.12, 26)
  const cx = x + w / 2
  const eave = w * 0.06
  const wx = (fx: number) => x + fx * w
  const wy = (fy: number) => top + fy * (h - footH)
  const roofPath =
    roof === 'mansard'
      ? `M${f(x - eave)} ${f(top)} L${f(x + w * 0.08)} ${f(top - roofH * 0.7)} L${f(x + w * 0.28)} ${f(top - roofH)} L${f(x + w * 0.72)} ${f(top - roofH)} L${f(x + w * 0.92)} ${f(top - roofH * 0.7)} L${f(x + w + eave)} ${f(top)} Z`
      : roof === 'hip'
        ? `M${f(x - eave)} ${f(top)} L${f(x + w * 0.22)} ${f(top - roofH)} L${f(x + w * 0.78)} ${f(top - roofH)} L${f(x + w + eave)} ${f(top)} Z`
        : `M${f(x - eave)} ${f(top)} Q${f(x + w * 0.22)} ${f(top - roofH * 0.48)} ${f(cx + lean * 2)} ${f(top - roofH)} Q${f(x + w * 0.8)} ${f(top - roofH * 0.5)} ${f(x + w + eave)} ${f(top)} Z`
  const apex = { x: roof === 'gable' || roof === 'steep' ? cx + lean * 2 : cx, y: top - roofH }
  const rand = seeded(seed)
  return (
    <g data-house="" transform={`rotate(${f(lean)} ${f(cx)} ${f(base)})`}>
      <ellipse cx={cx} cy={base + 4} rx={w * 0.62} ry={8} fill={k.ink} opacity="0.35" />
      {/* Chimneys behind the roof */}
      {chimneys.map((c) => (
        <g key={`ch-${f(c)}`}>
          <rect x={wx(c) - w * 0.05} y={top - roofH * 0.95} width={w * 0.1} height={roofH * 0.8} fill={`url(#${id.bricks})`} stroke={k.ink} strokeOpacity="0.5" />
          <rect x={wx(c) - w * 0.065} y={top - roofH * 0.98} width={w * 0.13} height={6} fill={k.stoneShade} />
          <rect x={wx(c) - w * 0.03} y={top - roofH * 1.04} width={w * 0.025} height={8} fill={k.stoneShade} />
          <rect x={wx(c) + w * 0.01} y={top - roofH * 1.04} width={w * 0.025} height={8} fill={k.stoneShade} />
        </g>
      ))}
      {/* Walls, shaded away from the square's light, and the stone foundation */}
      <rect x={x} y={top} width={w} height={h - footH} fill={k.wall} />
      <rect x={x} y={top} width={w} height={h - footH} fill={`url(#${id.shade})`} />
      <rect x={x - 3} y={base - footH} width={w + 6} height={footH} fill={`url(#${id.stones})`} />
      <path d={`M${f(x - 4)} ${f(base - footH)} H${f(x + w + 4)}`} stroke={k.trim} strokeOpacity="0.6" strokeWidth="2.5" />
      {timber ? <Timber x={x} top={top} w={w} h={(h - footH) * 0.46} ink={k.timber} /> : null}
      {timber ? <path d={`M${f(x)} ${f(top + (h - footH) * 0.46)} H${f(x + w)}`} stroke={k.timber} strokeWidth={w * 0.03} /> : null}
      {ivy ? <Ivy x={ivy === 'left' ? x + 4 : x + w - 4} top={top + 6} base={base - footH} dir={ivy === 'left' ? 1 : -1} k={k} rand={rand} /> : null}
      {windows.map((win, i) => (
        <Window key={`w-${String(i)}`} x={wx(win.x)} y={wy(win.y)} w={win.w * w} h={win.h * (h - footH)} win={win} k={k} glowId={id.window} tag={windowTag} blooms={blooms} breathe={breathe} pane={renderPane ? (d) => renderPane(i, d) : undefined} />
      ))}
      {door ? <Door x={wx(door.x)} base={base - footH} w={door.w * w} h={Math.min((h - footH) * 0.42, door.w * w * 2.1)} open={door.open ?? false} lit={door.lit ?? false} k={k} planks={id.planks} stones={id.stones} /> : null}
      {balcony ? <Balcony x0={wx(balcony.x0)} x1={wx(balcony.x1)} y={wy(balcony.y)} k={k} /> : null}
      {sign ? <Sign x={sign === 'left' ? x : x + w} y={wy(0.52)} dir={sign === 'left' ? -1 : 1} k={k} /> : null}
      {/* The roof: shingles, a shadow under the eaves, carved barge boards and a finial */}
      <path d={`M${f(x)} ${f(top)} H${f(x + w)} V${f(top + 10)} H${f(x)} Z`} fill={k.roofShade} opacity="0.7" />
      <path d={roofPath} fill={`url(#${id.shingles})`} stroke={k.roofShade} strokeWidth="2" />
      <path d={roofPath} fill="none" stroke={k.trim} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="7 3" />
      <circle cx={apex.x} cy={apex.y - 7} r="4" fill={k.iron} />
      <path d={`M${f(apex.x)} ${f(apex.y)} V${f(apex.y - 16)}`} stroke={k.iron} strokeWidth="2.5" />
      {dormer ? <Dormer x={wx(dormer.x)} top={top} roofH={roofH} w={w * 0.22} lit={dormer.lit ?? false} k={k} shingles={id.shingles} /> : null}
      {children}
    </g>
  )
}

/** Half-timber framing: posts, a rail and diagonal braces. */
function Timber({ x, top, w, h, ink }: { x: number; top: number; w: number; h: number; ink: string }) {
  const t = Math.max(3, w * 0.025)
  return (
    <g stroke={ink} strokeWidth={t} strokeLinecap="square" fill="none">
      <path d={`M${f(x + t / 2)} ${f(top)} V${f(top + h)} M${f(x + w - t / 2)} ${f(top)} V${f(top + h)} M${f(x + w / 2)} ${f(top)} V${f(top + h)}`} />
      <path d={`M${f(x)} ${f(top + t / 2)} H${f(x + w)}`} />
      <path d={`M${f(x + t)} ${f(top + h)} L${f(x + w * 0.18)} ${f(top)} M${f(x + w - t)} ${f(top + h)} L${f(x + w * 0.82)} ${f(top)}`} />
    </g>
  )
}

function Window({ x, y, w, h, win, k, glowId, tag, blooms, breathe, pane: customPane }: { x: number; y: number; w: number; h: number; win: HouseWindow; k: ArtInks; glowId: string; tag?: string; blooms: readonly string[]; breathe: boolean; pane?: (d: string) => ReactNode }) {
  const lit = win.lit ?? false
  const r = win.arch ? w / 2 : 3
  const pane = win.arch ? `M${f(x)} ${f(y + h)} V${f(y + r)} A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V${f(y + h)} Z` : `M${f(x)} ${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`
  const data = tag ? { [`data-${tag}`]: lit ? 'lit' : 'dark' } : {}
  return (
    <g data-window={lit ? 'lit' : 'dark'}>
      {lit ? <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 1.4} ry={h * 1.1} fill={`url(#${glowId})`} className={breathe ? 'animate-realm-glint' : undefined} style={breathe ? { animationDuration: '4s' } : undefined} /> : null}
      {win.shutters ? (
        <g fill={k.timber} stroke={k.ink} strokeOpacity="0.5">
          <rect x={x - w * 0.42} y={y} width={w * 0.36} height={h} rx="2" />
          <rect x={x + w * 1.06} y={y} width={w * 0.36} height={h} rx="2" />
          <path d={`M${f(x - w * 0.38)} ${f(y + h * 0.3)} H${f(x - w * 0.1)} M${f(x - w * 0.38)} ${f(y + h * 0.6)} H${f(x - w * 0.1)} M${f(x + w * 1.1)} ${f(y + h * 0.3)} H${f(x + w * 1.38)} M${f(x + w * 1.1)} ${f(y + h * 0.6)} H${f(x + w * 1.38)}`} />
        </g>
      ) : null}
      <path d={pane} fill={k.trim} stroke={k.trim} strokeWidth="7" strokeLinejoin="round" />
      {customPane ? customPane(pane) : <path {...data} d={pane} fill={lit ? k.lit : k.pane} />}
      {/* Mullions and transom */}
      <path d={`M${f(x + w / 2)} ${f(y + (win.arch ? r * 0.4 : 0))} V${f(y + h)} M${f(x)} ${f(y + h * 0.55)} H${f(x + w)}`} stroke={k.timber} strokeWidth={Math.max(2, w * 0.07)} />
      {lit ? <path d={`M${f(x + w * 0.15)} ${f(y + h * 0.15)} l${f(w * 0.2)} 0`} stroke={k.litGlow} strokeWidth="2" opacity="0.8" /> : null}
      <rect x={x - 5} y={y + h} width={w + 10} height={5} fill={k.trim} />
      {win.box ? (
        <g>
          <rect x={x - 4} y={y + h + 5} width={w + 8} height={9} fill={k.timber} />
          {Array.from({ length: Math.max(3, Math.round(w / 9)) }, (_, i) => (
            <circle key={`bl-${String(i)}`} cx={x + 2 + i * 9} cy={y + h + 4 - (i % 2) * 3} r={4} fill={blooms.length > 0 ? blooms[i % blooms.length] : k.ivyLight} />
          ))}
        </g>
      ) : null}
    </g>
  )
}

function Door({ x, base, w, h, open, lit, k, planks, stones }: { x: number; base: number; w: number; h: number; open: boolean; lit: boolean; k: ArtInks; planks: string; stones: string }) {
  const r = w / 2
  const arch = `M${f(x)} ${f(base)} V${f(base - h + r)} A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(base - h + r)} V${f(base)} Z`
  return (
    <g data-door={open ? 'open' : 'closed'}>
      <path d={`M${f(x - 7)} ${f(base)} V${f(base - h + r)} A${f(r + 7)} ${f(r + 7)} 0 0 1 ${f(x + w + 7)} ${f(base - h + r)} V${f(base)} Z`} fill={`url(#${stones})`} />
      <path d={arch} fill={open ? (lit ? k.lit : k.ink) : `url(#${planks})`} />
      {open ? <path d={`M${f(x)} ${f(base)} L${f(x - w * 0.28)} ${f(base + 2)} V${f(base - h + r * 0.6)} L${f(x)} ${f(base - h + r)} Z`} fill={`url(#${planks})`} /> : null}
      {!open ? <circle cx={x + w * 0.78} cy={base - h * 0.45} r={Math.max(2, w * 0.06)} fill={k.trim} /> : null}
      <path d={`M${f(x + w * 0.12)} ${f(base - h + r)} A${f(r * 0.88)} ${f(r * 0.88)} 0 0 1 ${f(x + w * 0.88)} ${f(base - h + r)} Z`} fill={lit || open ? k.lit : k.pane} opacity="0.9" />
      <rect x={x - 10} y={base} width={w + 20} height={6} fill={k.stoneShade} />
    </g>
  )
}

function Dormer({ x, top, roofH, w, lit, k, shingles }: { x: number; top: number; roofH: number; w: number; lit: boolean; k: ArtInks; shingles: string }) {
  const y = top - roofH * 0.42
  return (
    <g data-dormer="">
      <rect x={x - w / 2} y={y} width={w} height={roofH * 0.3} fill={k.wall} stroke={k.ink} strokeOpacity="0.4" />
      <rect x={x - w * 0.28} y={y + 5} width={w * 0.56} height={roofH * 0.2} rx="2" fill={lit ? k.lit : k.pane} stroke={k.trim} strokeWidth="3" />
      <path d={`M${f(x - w * 0.7)} ${f(y + 2)} L${f(x)} ${f(y - roofH * 0.22)} L${f(x + w * 0.7)} ${f(y + 2)} Z`} fill={`url(#${shingles})`} stroke={k.trim} strokeOpacity="0.6" strokeWidth="2.5" />
    </g>
  )
}

/** A wrought-iron balcony with balusters and scrolls. */
function Balcony({ x0, x1, y, k }: { x0: number; x1: number; y: number; k: ArtInks }) {
  const n = Math.max(4, Math.round((x1 - x0) / 10))
  return (
    <g data-balcony="" stroke={k.iron} fill="none" strokeWidth="2.2">
      <path d={`M${f(x0)} ${f(y)} H${f(x1)}`} strokeWidth="4" />
      <path d={`M${f(x0 - 4)} ${f(y + 26)} H${f(x1 + 4)}`} strokeWidth="5" />
      {Array.from({ length: n + 1 }, (_, i) => {
        const bx = x0 + ((x1 - x0) * i) / n
        return <path key={`b-${String(i)}`} d={i % 2 ? `M${f(bx)} ${f(y)} V${f(y + 26)}` : `M${f(bx)} ${f(y + 26)} C${f(bx - 5)} ${f(y + 18)} ${f(bx + 5)} ${f(y + 8)} ${f(bx)} ${f(y)}`} />
      })}
    </g>
  )
}

/** A hanging sign on a curling iron bracket. */
function Sign({ x, y, dir, k }: { x: number; y: number; dir: 1 | -1; k: ArtInks }) {
  const end = x + dir * 46
  return (
    <g data-sign="">
      <path d={`M${f(x)} ${f(y)} H${f(end)} M${f(x)} ${f(y + 18)} Q${f(x + dir * 20)} ${f(y + 4)} ${f(end - dir * 6)} ${f(y)}`} stroke={k.iron} strokeWidth="3" fill="none" />
      <path d={`M${f(end - dir * 30)} ${f(y)} V${f(y + 8)} M${f(end - dir * 6)} ${f(y)} V${f(y + 8)}`} stroke={k.iron} strokeWidth="1.5" />
      <rect x={Math.min(end, end - dir * 36)} y={y + 8} width="36" height="26" rx="4" fill={k.timber} stroke={k.trim} strokeWidth="2" />
      <circle cx={end - dir * 18} cy={y + 21} r="6" fill={k.trim} opacity="0.75" />
    </g>
  )
}

/** Ivy climbing a wall: a wandering vine with leaves, seeded so it never changes. */
function Ivy({ x, top, base, dir, k, rand }: { x: number; top: number; base: number; dir: 1 | -1; k: ArtInks; rand: () => number }) {
  const steps = Math.max(4, Math.round((base - top) / 26))
  const pts = Array.from({ length: steps + 1 }, (_, i) => ({ x: x + dir * (6 + Math.sin(i * 1.3) * 10 + rand() * 6), y: base - ((base - top) * i) / steps }))
  const vine = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${f(p.x)} ${f(p.y)}`).join(' ')
  const leaves: [string[], string[]] = [[], []]
  pts.forEach((p, i) => {
    for (const s of [-1, 1]) {
      const lx = p.x + s * (6 + rand() * 8)
      const ly = p.y - 6 + rand() * 8
      leaves[(i + s + 3) % 3 === 0 ? 1 : 0].push(`M${f(lx)} ${f(ly)} q${f(s * 7)} -6 ${f(s * 12)} 0 q${f(-s * 5)} 6 ${f(-s * 12)} 0 Z`)
    }
  })
  return (
    <g data-ivy="">
      <path d={vine} stroke={k.ivy} strokeWidth="2.5" fill="none" />
      <path d={leaves[0].join(' ')} fill={k.ivy} />
      <path d={leaves[1].join(' ')} fill={k.ivyLight} />
    </g>
  )
}
