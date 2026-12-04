import { THORNVEIL_INK as I } from '../../content/palette'
import { Bell, Bloom, Fern, Ivy, Leaf, Mushroom } from './kit'
import { loop } from './kitStyle'

// L5 (the twisted trees that frame the garden, one branch arching over the top) and L6 (leaves,
// blossoms and mushrooms in the four corners, kept clear of every hotspot: FOREGROUND_RECTS).

/** L5: two great twisted trees with spreading roots and ivy; the right one's branch carries the planter. */
export function FramingTrees({ animate }: { animate: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-framing="">
      {/* Left tree */}
      <path d="M-40 900 C-20 760 40 700 30 560 C22 440 80 360 60 240 C50 160 90 80 70 0 H170 C160 80 140 150 150 240 C164 380 110 460 120 580 C128 700 210 780 260 900 Z" fill={I.bark} stroke={I.barkLight} strokeWidth="3" />
      <path d="M90 900 C120 840 180 820 240 830 M30 900 C10 860 -10 850 -40 850" fill="none" stroke={I.bark} strokeWidth="26" strokeLinecap="round" />
      <path d="M120 200 C200 170 260 120 340 110 M100 120 C160 90 220 40 300 30" fill="none" stroke={I.bark} strokeWidth="18" strokeLinecap="round" />
      <path d="M70 0 C80 60 60 120 84 200 M150 300 C130 380 150 460 130 540" fill="none" stroke={I.barkLight} strokeWidth="4" opacity="0.6" />
      <Ivy points={[[60, 560], [70, 520], [58, 480], [74, 440], [62, 400], [80, 360], [72, 320]]} />
      <Ivy points={[[140, 620], [128, 580], [140, 540], [130, 500]]} fill={I.emerald} />
      {[[330, 104, 30], [300, 40, -20], [250, 140, 60], [200, 70, -40]].map(([x, y, a], i) => (
        <g key={`ltl-${String(i)}`} {...loop(animate, 'animate-realm-plant-sway', '0% 50%', i * 1.3)}>
          <Leaf x={x} y={y} angle={a} size={44} fill={i % 2 ? I.forest : I.emerald} />
        </g>
      ))}
      {/* Right tree; its long branch arches over the garden to hold the planter's chain */}
      <path d="M1640 900 C1620 760 1560 700 1570 560 C1578 440 1520 360 1540 240 C1550 160 1510 80 1530 0 H1430 C1440 80 1460 150 1450 240 C1436 380 1490 460 1480 580 C1472 700 1390 780 1340 900 Z" fill={I.bark} stroke={I.barkLight} strokeWidth="3" />
      <path d="M1510 900 C1480 840 1420 820 1360 830 M1570 900 C1590 860 1610 850 1640 850" fill="none" stroke={I.bark} strokeWidth="26" strokeLinecap="round" />
      <path d="M1460 160 C1300 120 1120 70 980 58 C930 54 896 54 870 56" fill="none" stroke={I.bark} strokeWidth="20" strokeLinecap="round" />
      <path d="M1460 160 C1300 120 1120 70 980 58 C930 54 896 54 870 56" fill="none" stroke={I.barkLight} strokeWidth="3" opacity="0.6" />
      <Ivy points={[[1540, 560], [1530, 520], [1544, 480], [1528, 440], [1540, 400], [1524, 360]]} />
      <Ivy points={[[1200, 92], [1196, 116], [1206, 140], [1198, 162]]} fill={I.emerald} />
      <Ivy points={[[1040, 66], [1036, 90], [1046, 112]]} />
      {[[1300, 110, 160], [1120, 74, 200], [960, 60, 180], [1380, 140, 140]].map(([x, y, a], i) => (
        <g key={`rtl-${String(i)}`} {...loop(animate, 'animate-realm-plant-sway', '100% 50%', i * 1.1)}>
          <Leaf x={x} y={y} angle={a} size={40} fill={i % 2 ? I.emerald : I.forest} />
        </g>
      ))}
      <g {...loop(animate, 'animate-realm-plant-sway', '50% 0%', 2)}>
        <Bell x={1260} y={100} size={52} fill={I.lavender} />
      </g>
    </svg>
  )
}

/** L6: the nearest leaves, drooping blossoms and mushrooms, only in the corners. */
export function Foreground({ animate }: { animate: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-foreground="">
      {/* Bottom left (x 0–330, y 700–900) */}
      <g {...loop(animate, 'animate-realm-plant-sway', '0% 100%', 0.5)}>
        <Leaf x={0} y={860} angle={-40} size={180} fill={I.forestDeep} />
        <Leaf x={40} y={900} angle={-70} size={160} fill={I.forest} />
      </g>
      <Fern x={210} y={900} size={150} fronds={6} fill={I.forestDeep} spread={150} />
      <Mushroom x={120} y={880} size={120} cap={I.rose} />
      <Mushroom x={240} y={890} size={70} cap={I.lavender} />
      <Bloom x={300} y={820} r={30} petals={7} fill={I.lavender} heart={I.glow} />
      {/* Bottom right (x 1270–1600, y 690–900) */}
      <g {...loop(animate, 'animate-realm-plant-sway', '100% 100%', 2)}>
        <Leaf x={1600} y={850} angle={220} size={190} fill={I.forestDeep} />
        <Leaf x={1580} y={900} angle={250} size={160} fill={I.forest} />
      </g>
      <Fern x={1400} y={900} size={150} fronds={6} fill={I.forestDeep} spread={150} />
      <Mushroom x={1500} y={890} size={110} cap={I.lavender} />
      <Bell x={1300} y={710} size={70} fill={I.rose} />
      {/* Top corners: hanging leaves */}
      <g {...loop(animate, 'animate-realm-plant-sway', '0% 0%', 1)}>
        <Leaf x={0} y={40} angle={20} size={170} fill={I.forestDeep} />
        <Leaf x={0} y={110} angle={10} size={130} fill={I.forest} />
      </g>
      <g {...loop(animate, 'animate-realm-plant-sway', '100% 0%', 3)}>
        <Leaf x={1600} y={50} angle={160} size={170} fill={I.forestDeep} />
        <Leaf x={1600} y={120} angle={170} size={130} fill={I.forest} />
      </g>
    </svg>
  )
}

/** L7: the vignette, as a CSS gradient (no full-screen image to decode). */
export function Vignette() {
  return (
    <div
      data-layer-art="l7-vignette"
      className="absolute inset-0"
      style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent 55%, ${I.skyDeep}cc 100%)` }}
    />
  )
}
