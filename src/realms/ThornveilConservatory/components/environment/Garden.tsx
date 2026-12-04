import { THORNVEIL_INK as I } from '../../content/palette'
import { Bell, Bloom, Fern, Glow, GlowDef, Ivy, Leaf, Mushroom } from './kit'
import { loop } from './kitStyle'

// L2 (old stone structures and hedges) and L3 (the overgrown midground garden).

/** A gothic stone arch, broken at the top on one side, overgrown with ivy. */
function RuinedArch({ x, y, w, h, broken }: { x: number; y: number; w: number; h: number; broken: 'left' | 'right' }) {
  const pillar = w * 0.16
  const crown = broken === 'left' ? `M${String(x + w - pillar)} ${String(y + h * 0.35)} C${String(x + w - pillar)} ${String(y + h * 0.05)} ${String(x + w / 2 + 20)} ${String(y)} ${String(x + w / 2 - 10)} ${String(y + h * 0.04)}` : `M${String(x + pillar)} ${String(y + h * 0.35)} C${String(x + pillar)} ${String(y + h * 0.05)} ${String(x + w / 2 - 20)} ${String(y)} ${String(x + w / 2 + 10)} ${String(y + h * 0.04)}`
  return (
    <g>
      <rect x={x} y={y + h * 0.3} width={pillar} height={h * 0.7} fill={I.stone} stroke={I.stoneDark} strokeWidth="2" />
      <rect x={x + w - pillar} y={y + h * 0.3} width={pillar} height={h * 0.7} fill={I.stone} stroke={I.stoneDark} strokeWidth="2" />
      <path d={crown} fill="none" stroke={I.stone} strokeWidth={pillar * 0.8} strokeLinecap="round" />
      {[0.45, 0.6, 0.75, 0.9].map((t) => (
        <path key={`c-${String(t)}`} d={`M${String(x)} ${String(y + h * t)} h${String(pillar)} M${String(x + w - pillar)} ${String(y + h * t)} h${String(pillar)}`} stroke={I.stoneDark} strokeWidth="1.5" />
      ))}
      <rect x={x - 6} y={y + h - 12} width={w + 12} height={12} fill={I.stoneDark} />
    </g>
  )
}

/** A stone lamp post with a warm lantern. */
function LampPost({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g>
      {lit ? <Glow x={x} y={y - 92} r={44} id="tv-env-lamp" /> : null}
      <rect x={x - 5} y={y - 80} width={10} height={80} fill={I.iron} />
      <rect x={x - 12} y={y - 6} width={24} height={8} fill={I.iron} />
      <path d={`M${String(x - 12)} ${String(y - 80)} H${String(x + 12)} L${String(x + 8)} ${String(y - 104)} H${String(x - 8)} Z`} fill={lit ? I.amberLight : I.stone} stroke={I.gold} strokeWidth="1.5" />
      <path d={`M${String(x - 10)} ${String(y - 104)} L${String(x)} ${String(y - 114)} L${String(x + 10)} ${String(y - 104)} Z`} fill={I.iron} />
    </g>
  )
}

/** L2: stone ruins either side, a hedge line and the balustrade terrace before the glasshouse. */
export function StoneGarden({ awake }: { awake: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-stone="">
      <defs>
        <GlowDef id="tv-env-lamp" colour={I.amberLight} strength={0.7} />
      </defs>
      {/* Hedges and the ground of the garden */}
      <path d="M0 500 C160 470 320 470 470 450 C620 430 980 430 1130 450 C1280 470 1440 470 1600 500 V900 H0 Z" fill={I.forestDeep} />
      <path d="M160 470 C200 440 260 444 290 470 C320 446 380 446 410 466 Z" fill={I.forest} />
      <path d="M1190 466 C1220 444 1280 444 1310 470 C1340 444 1400 440 1440 470 Z" fill={I.forest} />
      {/* The balustrade terrace before the plinth */}
      <rect x={430} y={404} width={740} height={10} fill={I.stone} />
      <g fill={I.stone}>
        {Array.from({ length: 24 }, (_, k) => 444 + k * 30).filter((x) => x < 744 || x > 856).map((x) => (
          <rect key={`bal-${String(x)}`} x={x} y={414} width={8} height={18} rx={3} />
        ))}
      </g>
      <rect x={430} y={430} width={740} height={8} fill={I.stoneDark} />
      {/* Old stone ruins */}
      <RuinedArch x={180} y={250} w={220} h={250} broken="left" />
      <Ivy points={[[190, 500], [196, 460], [188, 420], [198, 380], [210, 340], [232, 300], [260, 276]]} />
      <RuinedArch x={1200} y={270} w={200} h={230} broken="right" />
      <Ivy points={[[1388, 500], [1382, 462], [1392, 420], [1380, 380], [1366, 340]]} fill={I.emerald} />
      <path d="M1220 500 V430 H1260 V500 Z" fill={I.stoneDark} opacity="0.7" />
      <LampPost x={470} y={440} lit />
      <LampPost x={1130} y={440} lit={awake} />
    </svg>
  )
}

/** L3: oversized flowers, mushrooms and drooping blossoms around the destinations. */
export function MidGarden({ animate, awake }: { animate: boolean; awake: boolean }) {
  const sway = (delay: number) => loop(animate, 'animate-realm-plant-sway', '50% 100%', delay)
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-mid="">
      <defs>
        <GlowDef id="tv-env-shroom" colour={I.turquoise} strength={0.5} />
      </defs>
      {/* Left: giant blooms and glowing mushrooms beside the ruins */}
      <g {...sway(0)}>
        <path d="M470 600 C468 540 480 500 500 470" fill="none" stroke={I.forest} strokeWidth="6" />
        <Leaf x={474} y={560} angle={200} size={46} fill={I.forest} />
        <Bloom x={500} y={470} r={34} petals={7} fill={I.lavender} heart={I.glow} />
      </g>
      <g {...sway(2.4)}>
        <path d="M420 610 C410 560 416 530 430 510" fill="none" stroke={I.forest} strokeWidth="5" />
        <Bloom x={430} y={510} r={24} petals={6} fill={I.rose} heart={I.amberLight} turn={20} />
      </g>
      <Glow x={540} y={590} r={60} id="tv-env-shroom" opacity={awake ? 1 : 0.7} />
      <Mushroom x={520} y={620} size={70} cap={I.rose} />
      <Mushroom x={566} y={626} size={44} cap={I.lavender} />
      <Fern x={360} y={590} size={70} fronds={5} fill={I.moss} />
      {/* Right: tall bells and broad leaves near the fountain */}
      <g {...sway(1.2)}>
        <path d="M1110 620 C1116 560 1100 520 1080 500" fill="none" stroke={I.forest} strokeWidth="6" />
        <Bell x={1080} y={500} size={60} fill={I.lavender} />
        <Bell x={1094} y={540} size={44} fill={I.rose} />
      </g>
      <g {...sway(3.6)}>
        <path d="M1270 640 C1276 580 1290 540 1310 520" fill="none" stroke={I.forest} strokeWidth="6" />
        <Bloom x={1310} y={520} r={38} petals={8} fill={I.emerald} heart={I.budGreen} />
      </g>
      <Glow x={1240} y={640} r={60} id="tv-env-shroom" opacity={awake ? 1 : 0.7} />
      <Mushroom x={1230} y={660} size={64} cap={I.lavender} />
      <Mushroom x={1270} y={664} size={40} cap={I.rose} />
      <Fern x={1060} y={640} size={60} fronds={4} fill={I.forest} />
      {/* Midground leaves along the hedges */}
      {[[330, 520, 200], [600, 490, 220], [990, 490, -40], [1370, 530, -20]].map(([x, y, a]) => (
        <Leaf key={`ml-${String(x)}`} x={x} y={y} angle={a} size={60} fill={I.forest} />
      ))}
    </svg>
  )
}
