import { seededRandom } from '@core/realm/performance'

// ═══════════════════════════════════════════════════════════════════════════
// A small illustrated forest kit for the Whispering Wilds (placeholder art,
// design §2.5). Pure SVG groups, drawn in artboard units: layered fills,
// rim light and soft glows, never filters. Every piece is decorative; the
// shell's buttons carry all meaning. Seeds keep each scene identical on
// every render and in every test.
// ═══════════════════════════════════════════════════════════════════════════

export interface Tone {
  dark: string
  mid: string
  light: string
}

/** A soft round glow: concentric circles fading out (no gradient ids needed). */
export function Glow({ x, y, r, colour, strength = 0.5 }: { x: number; y: number; r: number; colour: string; strength?: number }) {
  return (
    <g>
      {[1, 0.7, 0.45, 0.25].map((k) => (
        <circle key={k} cx={x} cy={y} r={r * k} fill={colour} opacity={(strength * (1.15 - k)) / 2.2} />
      ))}
    </g>
  )
}

/** A clump of foliage: big dark blobs, mid-tone body, light tips on the lit side. */
export function Foliage({ x, y, r, seed, tone, lit = -1, count = 9 }: { x: number; y: number; r: number; seed: number; tone: Tone; lit?: -1 | 1; count?: number }) {
  const random = seededRandom(seed)
  const blobs = Array.from({ length: count }, () => ({ dx: (random() - 0.5) * r * 1.6, dy: (random() - 0.5) * r * 0.9, s: 0.35 + random() * 0.4 }))
  return (
    <g>
      {blobs.map((b, i) => (
        <circle key={`d${String(i)}`} cx={x + b.dx} cy={y + b.dy + r * 0.12} r={r * b.s} fill={tone.dark} />
      ))}
      {blobs.map((b, i) => (
        <circle key={`m${String(i)}`} cx={x + b.dx + lit * r * 0.05} cy={y + b.dy - r * 0.04} r={r * b.s * 0.8} fill={tone.mid} />
      ))}
      {blobs
        .filter((_, i) => i % 3 === 0)
        .map((b, i) => (
          <circle key={`l${String(i)}`} cx={x + b.dx + lit * r * 0.12} cy={y + b.dy - r * 0.12} r={r * b.s * 0.38} fill={tone.light} opacity="0.55" />
        ))}
    </g>
  )
}

/**
 * A gnarled, twisted trunk with flaring roots and a pale rim on the lit side.
 * `lean` bends it sideways (units at the top).
 */
export function TwistedTrunk({ x, base, top, width, lean, tone, rim }: { x: number; base: number; top: number; width: number; lean: number; tone: Tone; rim: string }) {
  const w = width / 2
  const h = base - top
  const left = `M${x - w} ${base} C${x - w * 0.6} ${base - h * 0.35} ${x - w * 1.1 + lean * 0.4} ${base - h * 0.6} ${x - w * 0.45 + lean} ${top}`
  const right = `L${x + w * 0.45 + lean} ${top} C${x + w * 0.9 + lean * 0.4} ${base - h * 0.6} ${x + w * 0.5} ${base - h * 0.35} ${x + w} ${base}`
  const roots = `M${x - w * 2.1} ${base} C${x - w * 1.4} ${base - 14} ${x - w * 1.1} ${base - 30} ${x - w * 0.7} ${base - h * 0.12} L${x + w * 0.7} ${base - h * 0.12} C${x + w * 1.1} ${base - 30} ${x + w * 1.4} ${base - 14} ${x + w * 2.1} ${base} Z`
  return (
    <g>
      <path d={roots} fill={tone.dark} />
      <path d={`${left} ${right} Z`} fill={tone.dark} />
      {/* the lit body: the same outline narrowed about the trunk's own centre line */}
      <path d={`${left} ${right} Z`} fill={tone.mid} transform={`translate(${String(0.08 * x + w * 0.25)} 0) scale(0.92 1)`} opacity="0.55" />
      {/* bark grooves */}
      {[0.25, 0.5, 0.72].map((k) => (
        <path key={k} d={`M${x - w * 0.3 + lean * k} ${base - h * k} q${String(w * 0.3)} -${String(h * 0.08)} ${String(w * 0.1)} -${String(h * 0.16)}`} fill="none" stroke={tone.dark} strokeWidth="3" opacity="0.8" />
      ))}
      <path d={left} fill="none" stroke={rim} strokeOpacity="0.45" strokeWidth="2.5" />
      {/* a knot */}
      <ellipse cx={x + lean * 0.4} cy={base - h * 0.42} rx={w * 0.18} ry={w * 0.24} fill={tone.dark} stroke={tone.light} strokeOpacity="0.25" />
    </g>
  )
}

/** A tapering, crooked branch drawn as stacked strokes. */
export function Branch({ d, width, colour, rim }: { d: string; width: number; colour: string; rim?: string }) {
  return (
    <g>
      <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" />
      <path d={d} fill="none" stroke={colour} strokeWidth={width * 0.6} strokeLinecap="round" transform={`translate(0 -${String(width * 0.15)})`} />
      {rim ? <path d={d} fill="none" stroke={rim} strokeOpacity="0.3" strokeWidth={Math.max(1.5, width * 0.12)} strokeLinecap="round" transform={`translate(-${String(width * 0.3)} -${String(width * 0.3)})`} /> : null}
    </g>
  )
}

/** A conifer silhouette with ragged tiers. */
export function Conifer({ x, base, h, w, colour, rim }: { x: number; base: number; h: number; w: number; colour: string; rim?: string }) {
  const tiers = 5
  let d = `M${x} ${base - h}`
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * i) / tiers
    const half = (w / 2) * (i / tiers)
    d += ` L${x + half} ${y} L${x + half * 0.55} ${y - h * 0.05}`
  }
  for (let i = tiers; i >= 1; i--) {
    const y = base - h + (h * i) / tiers
    const half = (w / 2) * (i / tiers)
    d += ` L${x - half * 0.55} ${y - h * 0.05} L${x - half} ${y}`
  }
  return (
    <g>
      <path d={`${d} Z`} fill={colour} />
      <rect x={x - w * 0.04} y={base - h * 0.06} width={w * 0.08} height={h * 0.08} fill={colour} />
      {rim ? <path d={`M${x} ${base - h} L${x - w / 2} ${base}`} stroke={rim} strokeOpacity="0.2" strokeWidth="1.5" /> : null}
    </g>
  )
}

/** A rock with a lit top, a shadowed base and a cap of moss. */
export function Rock({ x, y, w, h, seed, tone, moss }: { x: number; y: number; w: number; h: number; seed: number; tone: Tone; moss?: string }) {
  const random = seededRandom(seed)
  const j = () => (random() - 0.5) * w * 0.12
  const d = `M${x - w / 2} ${y} C${x - w / 2 + j()} ${y - h * 0.7} ${x - w * 0.2 + j()} ${y - h} ${x + j()} ${y - h} C${x + w * 0.3} ${y - h + j()} ${x + w / 2 + j()} ${y - h * 0.6} ${x + w / 2} ${y} Z`
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={w * 0.58} ry={h * 0.14} fill={tone.dark} opacity="0.6" />
      <path d={d} fill={tone.mid} />
      {/* the shaded side: the outline shrunk about its base point and pushed right */}
      <path d={d} fill={tone.dark} opacity="0.55" transform={`translate(${String(0.2 * x + w * 0.18)} ${String(0.1 * y + h * 0.1)}) scale(0.8 0.9)`} />
      <path d={`M${x - w * 0.35} ${y - h * 0.62} Q${x - w * 0.05} ${y - h * 1.02} ${x + w * 0.25} ${y - h * 0.8}`} fill="none" stroke={tone.light} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      {moss ? <path d={`M${x - w * 0.42} ${y - h * 0.58} Q${x - w * 0.1} ${y - h * 1.08} ${x + w * 0.3} ${y - h * 0.82} Q${x + w * 0.05} ${y - h * 0.72} ${x - w * 0.42} ${y - h * 0.58} Z`} fill={moss} opacity="0.9" /> : null}
    </g>
  )
}

/** A toadstool: domed cap with light spots, a pale stem and an optional glow. */
export function Mushroom({ x, y, s, cap, stem, spots, glow }: { x: number; y: number; s: number; cap: string; stem: string; spots: string; glow?: string }) {
  return (
    <g>
      {glow ? <Glow x={x} y={y - 12 * s} r={26 * s} colour={glow} strength={0.7} /> : null}
      <path d={`M${x - 4 * s} ${y} Q${x - 5 * s} ${y - 9 * s} ${x - 3 * s} ${y - 13 * s} L${x + 3 * s} ${y - 13 * s} Q${x + 5 * s} ${y - 9 * s} ${x + 4 * s} ${y} Z`} fill={stem} />
      <path d={`M${x - 14 * s} ${y - 12 * s} Q${x} ${y - 32 * s} ${x + 14 * s} ${y - 12 * s} Q${x} ${y - 9 * s} ${x - 14 * s} ${y - 12 * s} Z`} fill={cap} />
      <circle cx={x - 5 * s} cy={y - 19 * s} r={2 * s} fill={spots} />
      <circle cx={x + 4 * s} cy={y - 22 * s} r={1.6 * s} fill={spots} />
      <circle cx={x + 8 * s} cy={y - 16 * s} r={1.2 * s} fill={spots} />
    </g>
  )
}

/** A little five-petal flower on a stem. */
export function Flower({ x, y, s, petal, centre, stem }: { x: number; y: number; s: number; petal: string; centre: string; stem: string }) {
  return (
    <g>
      <path d={`M${x} ${y} Q${x - 2 * s} ${y - 8 * s} ${x} ${y - 14 * s}`} fill="none" stroke={stem} strokeWidth={1.6 * s} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={x} cy={y - 18 * s} rx={2.6 * s} ry={4.4 * s} fill={petal} transform={`rotate(${String(a)} ${String(x)} ${String(y - 14 * s)})`} />
      ))}
      <circle cx={x} cy={y - 14 * s} r={2.2 * s} fill={centre} />
    </g>
  )
}

/** A fern frond: a curving rib with paired leaflets. */
export function Fern({ x, y, s, flip = 1, colour }: { x: number; y: number; s: number; flip?: 1 | -1; colour: string }) {
  const leaflets = Array.from({ length: 9 }, (_, i) => i)
  return (
    <g transform={`translate(${String(x)} ${String(y)}) scale(${String(flip * s)} ${String(s)})`}>
      <path d="M0 0 C10 -40 30 -70 70 -90" fill="none" stroke={colour} strokeWidth="3" strokeLinecap="round" />
      {leaflets.map((i) => {
        const t = (i + 1) / 10
        const px = 70 * t * t + 10 * t
        const py = -90 * t
        const len = 22 * (1 - t * 0.7)
        return (
          <g key={i}>
            <path d={`M${String(px)} ${String(py)} q-${String(len * 0.6)} -${String(len * 0.2)} -${String(len)} ${String(len * 0.3)}`} fill="none" stroke={colour} strokeWidth="2.4" strokeLinecap="round" />
            <path d={`M${String(px)} ${String(py)} q${String(len * 0.3)} -${String(len * 0.6)} ${String(len * 0.7)} -${String(len * 0.5)}`} fill="none" stroke={colour} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}

/** A tuft of grass blades. */
export function Grass({ x, y, h, colour, seed }: { x: number; y: number; h: number; colour: string; seed: number }) {
  const random = seededRandom(seed)
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const dx = (random() - 0.5) * h * 0.8
        const bend = (random() - 0.5) * h * 0.6
        return <path key={i} d={`M${x + dx} ${y} Q${x + dx + bend * 0.3} ${y - h * 0.6} ${x + dx + bend} ${y - h * (0.7 + random() * 0.4)}`} fill="none" stroke={colour} strokeWidth="2" strokeLinecap="round" />
      })}
    </g>
  )
}

/** A lantern hanging from a hook, or standing on a post, with its glow. */
export function Lantern({ x, y, s, glass, frame, lit, post = false }: { x: number; y: number; s: number; glass: string; frame: string; lit: boolean; post?: boolean }) {
  return (
    <g>
      {lit ? <Glow x={x} y={y + 16 * s} r={60 * s} colour={glass} strength={0.8} /> : null}
      {post ? <rect x={x - 3 * s} y={y + 34 * s} width={6 * s} height={70 * s} fill={frame} /> : <path d={`M${x} ${y - 20 * s} L${x} ${y}`} stroke={frame} strokeWidth={2 * s} />}
      <path d={`M${x - 9 * s} ${y + 2 * s} L${x + 9 * s} ${y + 2 * s} L${x + 6 * s} ${y - 3 * s} L${x - 6 * s} ${y - 3 * s} Z`} fill={frame} />
      <rect x={x - 8 * s} y={y + 2 * s} width={16 * s} height={24 * s} rx={3 * s} fill={lit ? glass : frame} opacity={lit ? 0.95 : 0.6} stroke={frame} strokeWidth={2 * s} />
      <path d={`M${x} ${y + 2 * s} V${y + 26 * s} M${x - 8 * s} ${y + 14 * s} H${x + 8 * s}`} stroke={frame} strokeWidth={1.2 * s} opacity="0.8" />
      <path d={`M${x - 10 * s} ${y + 26 * s} L${x + 10 * s} ${y + 26 * s} L${x + 6 * s} ${y + 32 * s} L${x - 6 * s} ${y + 32 * s} Z`} fill={frame} />
    </g>
  )
}

/** A ruined stone arch with ivy. */
export function RuinArch({ x, y, s, stone, shade, ivy }: { x: number; y: number; s: number; stone: string; shade: string; ivy: string }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) scale(${String(s)})`}>
      <path d="M-60 0 V-80 Q-60 -130 0 -136 Q60 -130 60 -80 V0 H40 V-78 Q40 -112 0 -116 Q-40 -112 -40 -78 V0 Z" fill={stone} />
      <path d="M40 0 V-78 Q40 -112 0 -116 L0 -136 Q60 -130 60 -80 V0 Z" fill={shade} opacity="0.6" />
      {[-100, -70, -40].map((yy) => (
        <path key={yy} d={`M-60 ${String(yy)} H-40 M40 ${String(yy)} H60`} stroke={shade} strokeWidth="2" />
      ))}
      <path d="M-62 -60 C-50 -90 -30 -120 0 -134 M-58 -20 C-70 -30 -66 -50 -60 -60" fill="none" stroke={ivy} strokeWidth="5" strokeLinecap="round" />
      {[-110, -95, -70, -45, -25].map((yy, i) => (
        <circle key={yy} cx={-60 + (i % 2) * 8 + (yy < -100 ? 20 : 0)} cy={yy} r="5" fill={ivy} />
      ))}
      <path d="M58 0 L72 -6 L80 0 Z M-70 0 L-58 -10 L-50 0 Z" fill={stone} />
    </g>
  )
}

/** A soft horizontal band of fog. */
export function FogBand({ y, h, colour, opacity, id }: { y: number; h: number; colour: string; opacity: number; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour} stopOpacity="0" />
          <stop offset="0.5" stopColor={colour} stopOpacity={opacity} />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="-100" y={y} width="1800" height={h} fill={`url(#${id})`} />
    </g>
  )
}

/** Scattered static sparkles (no animation; ambient motion comes from AmbientParticles). */
export function Sparkles({ seed, count, area, colour, size = 2.4 }: { seed: number; count: number; area: { x: number; y: number; w: number; h: number }; colour: string; size?: number }) {
  const random = seededRandom(seed)
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const cx = area.x + random() * area.w
        const cy = area.y + random() * area.h
        const r = size * (0.5 + random())
        return (
          <g key={i} opacity={0.4 + random() * 0.5}>
            <circle cx={cx} cy={cy} r={r * 2.4} fill={colour} opacity="0.18" />
            <circle cx={cx} cy={cy} r={r} fill={colour} />
          </g>
        )
      })}
    </g>
  )
}
