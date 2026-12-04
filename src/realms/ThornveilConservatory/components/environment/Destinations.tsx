import { THORNVEIL_INK as I } from '../../content/palette'
import { Bloom, Fern, Glow, GlowDef, Ivy, Mushroom, Reeds } from './kit'
import { leafPath, loop } from './kitStyle'
import type { ThornveilWorld } from './world'

// L4, the play plane: the garden paths and the three activity destinations, each a physical
// structure built into the garden. The shell's hotspot buttons sit on top of them at the same
// depth and stay the only controls; nothing here is interactive.

export interface DestinationsProps {
  world: ThornveilWorld
  /** Ambient loops may run (false under Still scene). */
  animate: boolean
  /** The reveal fade while a destination changes (CSS transition string, or "none"). */
  fade: string
}

const STONES = [
  [800, 880, 46], [770, 836, 40], [826, 800, 38], [760, 770, 34],
  [712, 744, 30], [672, 706, 28], [646, 664, 26], [650, 602, 24], [670, 556, 22], [694, 514, 20],
  [888, 744, 30], [930, 706, 28], [960, 664, 26], [976, 620, 24], [972, 572, 22], [958, 528, 20],
  [800, 500, 18], [796, 470, 16], [802, 442, 14], [798, 420, 12],
] as const

/** The stone paths: up from the front, round the vault to the pond and the laboratory, and on to the glasshouse doors. */
function Paths() {
  return (
    <g data-thornveil-paths="">
      <path d="M690 900 C700 840 730 790 760 760 L840 760 C870 790 900 840 910 900 Z" fill={I.stoneDark} opacity="0.85" />
      <path d="M760 770 C690 740 640 680 632 610 C628 560 650 520 690 496 L716 506 C682 530 668 566 672 610 C680 670 720 720 780 750 Z" fill={I.stoneDark} opacity="0.8" />
      <path d="M840 770 C910 740 960 690 976 630 C990 580 984 540 960 504 L934 512 C954 546 958 582 948 624 C934 680 890 724 820 752 Z" fill={I.stoneDark} opacity="0.8" />
      <path d="M786 520 L790 412 H810 L814 520 Z" fill={I.stoneDark} opacity="0.75" />
      {STONES.map(([x, y, r], i) => (
        <ellipse key={`st-${String(i)}`} cx={x} cy={y} rx={r} ry={r * 0.36} fill={i % 2 ? I.stone : I.stoneLight} opacity="0.55" />
      ))}
    </g>
  )
}

const PADS = [
  { x: 520, y: 462, r: 30, t: 20 },
  { x: 574, y: 476, r: 22, t: -30 },
  { x: 610, y: 444, r: 26, t: 60 },
  { x: 740, y: 470, r: 28, t: 140 },
  { x: 780, y: 446, r: 20, t: -80 },
  { x: 470, y: 440, r: 18, t: 100 },
] as const

/** An oversized lily pad with its notch. */
function Pad({ x, y, r, t }: { x: number; y: number; r: number; t: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) rotate(${String(t)}) scale(1 0.42)`}>
      <path d={`M0 0 L${String(r)} -4 A${String(r)} ${String(r)} 0 1 1 ${String(r)} 4 Z`} fill={I.emerald} stroke={I.tealDeep} strokeWidth="2" />
      <path d={`M0 0 L${String(-r * 0.8)} 0 M0 0 L${String(-r * 0.5)} ${String(-r * 0.6)} M0 0 L${String(-r * 0.5)} ${String(r * 0.6)}`} stroke={I.mossLight} strokeWidth="1.5" opacity="0.5" />
    </g>
  )
}

/** The Whispering Pond: a moonlit pool with giant lily pads, reeds and glowing flowers. */
function WhisperingPond({ alive, radiant, animate }: { alive: boolean; radiant: boolean; animate: boolean }) {
  return (
    <g data-destination="perfect-habitat" data-pond-alive={String(alive)}>
      <Glow x={630} y={448} r={260} ry={90} id="tv-env-pond" opacity={radiant ? 1 : 0.7} />
      <ellipse cx={620} cy={452} rx={206} ry={56} fill={I.stoneDark} />
      <ellipse cx={620} cy={450} rx={196} ry={50} fill="url(#tv-env-water)" />
      <ellipse cx={690} cy={438} rx={60} ry={6} fill={I.moon} opacity="0.25" />
      <ellipse cx={560} cy={462} rx={40} ry={4} fill={I.moon} opacity="0.15" />
      <g {...loop(animate, 'animate-realm-ripple', '50% 50%', 0)}>
        <ellipse cx={600} cy={456} rx={30} ry={6} fill="none" stroke={I.turquoise} strokeWidth="1.5" opacity="0.5" />
      </g>
      <g {...loop(animate, 'animate-realm-ripple', '50% 50%', 2.5)}>
        <ellipse cx={720} cy={462} rx={24} ry={5} fill="none" stroke={I.turquoise} strokeWidth="1.5" opacity="0.5" />
      </g>
      {PADS.map((p) => (
        <Pad key={`pad-${String(p.x)}`} {...p} />
      ))}
      {/* The great glowing water-lily, the pond's heart (the hotspot sits here) */}
      <Glow x={680} y={420} r={70} id="tv-env-lily" />
      <Pad x={680} y={432} r={46} t={200} />
      <Bloom x={680} y={414} r={26} petals={8} fill={I.lavender} heart={I.turquoise} />
      <Bloom x={680} y={416} r={15} petals={6} fill={I.moon} heart={I.glow} turn={30} />
      <Bloom x={610} y={438} r={10} petals={6} fill={I.rose} heart={I.glow} />
      <Bloom x={744} y={464} r={11} petals={6} fill={I.turquoise} heart={I.glow} />
      {/* Reeds, cattails and stones at the edges */}
      <Reeds x={430} y={452} h={70} count={6} />
      <Reeds x={812} y={456} h={60} count={5} />
      <Fern x={456} y={490} size={44} fronds={4} fill={I.forest} />
      {[[428, 470], [452, 494], [796, 486], [820, 470]].map(([x, y]) => (
        <ellipse key={`ps-${String(x)}`} cx={x} cy={y} rx={14} ry={6} fill={I.stone} />
      ))}
      {alive ? (
        <g data-pond-creatures="">
          {/* A frog on a lily pad and two small fish by the surface */}
          <g transform="translate(520 452)">
            <ellipse cx="0" cy="0" rx="13" ry="8" fill={I.moss} stroke={I.tealDeep} strokeWidth="1.5" />
            <circle cx="-6" cy="-7" r="4" fill={I.mossLight} />
            <circle cx="6" cy="-7" r="4" fill={I.mossLight} />
            <circle cx="-6" cy="-7" r="1.6" fill={I.night} />
            <circle cx="6" cy="-7" r="1.6" fill={I.night} />
            <path d="M-4 1 Q0 4 4 1" fill="none" stroke={I.tealDeep} strokeWidth="1.2" />
          </g>
          <g {...loop(animate, 'animate-realm-bob', '50% 50%', 1)}>
            <path d="M640 474 c8 -6 18 -6 24 0 c-6 6 -16 6 -24 0 Z M664 474 l8 -5 v10 Z" fill={I.amber} opacity="0.85" />
          </g>
          <g {...loop(animate, 'animate-realm-bob', '50% 50%', 2.6)}>
            <path d="M700 478 c7 -5 15 -5 20 0 c-5 5 -13 5 -20 0 Z M720 478 l7 -4 v8 Z" fill={I.amberLight} opacity="0.85" />
          </g>
          <NestingBird />
        </g>
      ) : null}
    </g>
  )
}

/** A glass specimen jar with liquid and a curled plant inside. */
function Jar({ x, y, w, h, liquid }: { x: number; y: number; w: number; h: number; liquid: string }) {
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} rx={4} fill={I.teal} fillOpacity="0.25" stroke={I.moon} strokeWidth="1.5" strokeOpacity="0.7" />
      <rect x={x + 2} y={y - h * 0.6} width={w - 4} height={h * 0.6 - 2} rx={3} fill={liquid} opacity="0.55" />
      <path d={`M${String(x + w / 2)} ${String(y - 4)} C${String(x + w * 0.2)} ${String(y - h * 0.4)} ${String(x + w * 0.85)} ${String(y - h * 0.55)} ${String(x + w * 0.45)} ${String(y - h * 0.75)}`} fill="none" stroke={I.mossLight} strokeWidth="2" />
      <rect x={x - 2} y={y - h - 6} width={w + 4} height={7} rx={2} fill={I.gold} />
    </g>
  )
}

/** The Curious Plant Laboratory: an iron-and-glass pavilion with a workbench, jars, flasks and a brass lamp. */
function PlantLaboratory({ lit, animate }: { lit: boolean; animate: boolean }) {
  return (
    <g data-destination="shadow-experiment" data-lab-lit={String(lit)}>
      {lit ? <Glow x={940} y={420} r={130} ry={100} id="tv-env-lamp-warm" /> : <Glow x={940} y={420} r={70} id="tv-env-lamp-warm" opacity={0.5} />}
      {/* Floor, back glass wall and the shadow it shows when the lamp is lit */}
      <rect x={866} y={500} width={252} height={12} fill={I.stone} />
      <rect x={884} y={364} width={216} height={78} fill={I.teal} fillOpacity="0.3" stroke={I.gold} strokeWidth="1.5" />
      <g stroke={I.gold} strokeWidth="1" opacity="0.6">
        {[928, 972, 1016, 1060].map((x) => (
          <path key={`lw-${String(x)}`} d={`M${String(x)} 364 V442`} />
        ))}
      </g>
      {lit ? (
        <g data-lab-shadow="" opacity="0.45" {...loop(animate, 'animate-realm-sway', '50% 100%', 0)}>
          <path d="M1010 440 C1000 410 1014 392 1030 384 C1046 392 1056 410 1046 440 Z M1028 384 C1020 372 1026 364 1034 366" fill={I.forestDeep} />
        </g>
      ) : null}
      {/* The workbench with drawers */}
      <rect x={876} y={440} width={232} height={14} fill={I.barkLight} stroke={I.bark} strokeWidth="2" />
      <rect x={884} y={454} width={10} height={48} fill={I.bark} />
      <rect x={1090} y={454} width={10} height={48} fill={I.bark} />
      <rect x={1000} y={456} width={84} height={28} fill={I.bark} stroke={I.barkLight} strokeWidth="1.5" />
      <circle cx={1042} cy={470} r={3} fill={I.gold} />
      {/* The brass lamp (the hotspot sits here) */}
      <path d="M916 440 H944 L938 432 H922 Z" fill={I.gold} />
      <path d="M930 432 V410 L944 402" fill="none" stroke={I.gold} strokeWidth="3" />
      <path d="M934 396 L962 390 L966 410 L940 414 Z" fill={I.gold} stroke={I.iron} strokeWidth="1.5" />
      <circle cx={952} cy={412} r={lit ? 7 : 5} fill={lit ? I.amberLight : I.stoneLight} />
      {/* Jars, a round flask on a stand and a glass cloche over a strange plant */}
      <Jar x={968} y={440} w={20} h={40} liquid={I.turquoise} />
      <Jar x={994} y={440} w={16} h={28} liquid={I.budGreen} />
      <g>
        <path d="M1030 404 V418 C1014 422 1012 440 1030 440 H1046 C1064 440 1062 422 1046 418 V404 Z" fill={I.teal} fillOpacity="0.3" stroke={I.moon} strokeWidth="1.5" strokeOpacity="0.7" />
        <path d="M1018 432 C1024 428 1052 428 1058 432 C1056 438 1020 438 1018 432 Z" fill={I.lavender} opacity="0.7" />
        <rect x={1028} y={398} width={20} height={7} rx={2} fill={I.gold} />
      </g>
      <g>
        <path d="M1066 440 C1062 400 1076 384 1088 380 C1100 384 1110 400 1106 440 Z" fill={I.teal} fillOpacity="0.25" stroke={I.moon} strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx={1086} cy={376} r={4} fill={I.gold} />
        <path d="M1086 440 C1080 420 1094 410 1088 398 M1086 426 C1076 420 1074 412 1078 406 M1088 418 C1098 414 1100 406 1096 400" fill="none" stroke={I.emerald} strokeWidth="2.5" />
        <circle cx={1088} cy={398} r={4} fill={I.rose} />
      </g>
      {/* Iron posts and the pitched glass roof */}
      <rect x={870} y={360} width={8} height={142} fill={I.iron} />
      <rect x={1106} y={360} width={8} height={142} fill={I.iron} />
      <path d="M862 364 L992 318 L1122 364 Z" fill={I.teal} fillOpacity="0.35" stroke={I.gold} strokeWidth="2" strokeLinejoin="round" />
      <path d="M906 352 L992 318 L1078 352" fill="none" stroke={I.gold} strokeWidth="1" opacity="0.7" />
      <path d="M992 318 V302" stroke={I.gold} strokeWidth="2.5" />
      <circle cx={992} cy={298} r={4} fill={I.glow} />
      <path d="M862 364 C876 372 890 372 904 364 C918 372 932 372 946 364 C960 372 974 372 988 364 C1002 372 1016 372 1030 364 C1044 372 1058 372 1072 364 C1086 372 1100 372 1122 364" fill="none" stroke={I.iron} strokeWidth="3" />
      <Ivy points={[[874, 364], [868, 384], [876, 404], [870, 426], [878, 448]]} />
      {/* A potted pitcher plant on the floor */}
      <path d="M892 502 L888 478 H916 L912 502 Z" fill={I.barkLight} />
      <path d="M898 478 C890 456 896 446 904 444 C910 450 912 464 906 478 Z" fill={I.emerald} stroke={I.tealDeep} strokeWidth="1.2" />
      <path d="M904 444 C900 438 904 434 910 436" fill="none" stroke={I.rose} strokeWidth="2" />
    </g>
  )
}

const ROOT_RIBS = [
  'M660 790 C650 720 690 640 720 590 C744 548 770 528 800 522',
  'M940 790 C950 720 910 640 880 590 C856 548 830 528 800 522',
  'M700 792 C690 740 712 700 734 668',
  'M900 792 C910 740 888 700 866 668',
  'M620 800 C640 770 660 760 690 760',
  'M980 800 C960 770 940 760 910 760',
  'M760 530 C740 500 750 476 776 470 M840 530 C860 500 850 476 824 470',
] as const

/** The Ancient Seed Vault: a monumental knot of tree roots around a glowing seed chamber. */
function SeedVault({ awake, animate }: { awake: boolean; animate: boolean }) {
  return (
    <g data-destination="grow-the-moonflower" data-vault-awake={String(awake)}>
      <Glow x={800} y={650} r={awake ? 190 : 140} id="tv-env-seed" opacity={awake ? 1 : 0.75} />
      {/* The root mass */}
      <path d="M630 800 C620 720 660 620 708 570 C744 532 772 516 800 514 C828 516 856 532 892 570 C940 620 980 720 970 800 Z" fill={I.bark} stroke={I.barkLight} strokeWidth="3" />
      {ROOT_RIBS.map((d, i) => (
        <path key={`rr-${String(i)}`} d={d} fill="none" stroke={i < 2 ? I.barkLight : I.bark} strokeWidth={i < 2 ? 22 : 14} strokeLinecap="round" />
      ))}
      {ROOT_RIBS.slice(0, 4).map((d, i) => (
        <path key={`rl-${String(i)}`} d={d} fill="none" stroke={awake ? I.budGreen : I.tealDeep} strokeWidth="3" strokeLinecap="round" opacity={awake ? 0.85 : 0.5} />
      ))}
      {/* The carved stone ring around the chamber */}
      <ellipse cx={800} cy={650} rx={74} ry={86} fill={I.stoneDark} stroke={I.stone} strokeWidth="6" />
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2
        return <circle key={`rn-${String(k)}`} cx={800 + Math.cos(a) * 80} cy={650 + Math.sin(a) * 92} r={3} fill={awake ? I.glow : I.stoneLight} />
      })}
      {/* The glowing chamber and the seed inside it (the hotspot sits here) */}
      <ellipse cx={800} cy={650} rx={58} ry={70} fill="url(#tv-env-chamber)" />
      <g {...loop(animate && awake, 'animate-glow-pulse', '50% 50%', 0)}>
        <ellipse cx={800} cy={656} rx={16} ry={22} fill={I.budGreen} stroke={I.gold} strokeWidth="2" />
        <path d="M800 636 C792 646 792 664 800 676" fill="none" stroke={I.gold} strokeWidth="1.5" opacity="0.8" />
      </g>
      <path d="M752 610 C780 630 820 630 848 610 M748 690 C780 676 820 676 852 690 M800 582 V600" fill="none" stroke={I.barkLight} strokeWidth="5" strokeLinecap="round" />
      {/* A stone threshold and moss */}
      <path d="M740 730 H860 L872 748 H728 Z" fill={I.stone} />
      <ellipse cx={680} cy={770} rx={34} ry={10} fill={I.moss} opacity="0.8" />
      <ellipse cx={924} cy={774} rx={30} ry={9} fill={I.moss} opacity="0.8" />
      <Mushroom x={700} y={760} size={34} cap={I.rose} gills={I.budGreen} />
      <Mushroom x={904} y={766} size={28} cap={I.lavender} gills={I.budGreen} />
      <Ivy points={[[720, 600], [712, 630], [720, 660], [710, 690], [716, 724]]} />
      <path d={leafPath(30)} fill={I.emerald} transform="translate(800 518) rotate(-120)" />
      <path d={leafPath(26)} fill={I.forest} transform="translate(800 518) rotate(-60)" />
    </g>
  )
}

/**
 * The moonflower on the vault's crown (design §5.4 restoration): after Grow the Moonflower it
 * stands tall, closed but glowing at the tip; from level 2 (the finale) it is open.
 */
function Moonflower({ bloomed, animate }: { bloomed: boolean; animate: boolean }) {
  return (
    <g data-moonflower={bloomed ? 'bloomed' : 'bud'}>
      <path d="M800 516 C794 494 806 476 800 452" fill="none" stroke={I.emerald} strokeWidth="5" strokeLinecap="round" />
      <path d={leafPath(28)} fill={I.emerald} transform="translate(799 496) rotate(-150)" />
      <path d={leafPath(26)} fill={I.mossLight} transform="translate(801 482) rotate(-30)" />
      <Glow x={800} y={442} r={bloomed ? 46 : 28} id="tv-env-seed" />
      {bloomed ? (
        <g {...loop(animate, 'animate-glow-pulse', '50% 50%', 1)}>
          <Bloom x={800} y={440} r={24} petals={8} fill={I.lavender} heart={I.glow} />
          <Bloom x={800} y={440} r={14} petals={6} fill={I.moon} heart={I.budGreen} turn={22} />
        </g>
      ) : (
        <path d="M800 456 C788 446 790 428 800 420 C810 428 812 446 800 456 Z" fill={I.lavender} stroke={I.gold} strokeWidth="1.5" />
      )}
    </g>
  )
}

/** A small bird nesting in the reeds, one of the pond's returned creatures. */
function NestingBird() {
  return (
    <g data-nesting-bird="" transform="translate(806 424)">
      <path d="M-14 10 C-8 16 8 16 14 10" fill="none" stroke={I.barkLight} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="0" cy="2" rx="10" ry="8" fill={I.lavender} />
      <circle cx="7" cy="-5" r="5" fill={I.lavender} />
      <circle cx="8" cy="-6" r="1.3" fill={I.night} />
      <path d="M12 -5 L17 -4 L12 -2 Z" fill={I.amber} />
    </g>
  )
}

export function Destinations({ world, animate, fade }: DestinationsProps) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-destinations="" style={{ transition: fade }}>
      <defs>
        <radialGradient id="tv-env-water" cx="0.6" cy="0.3" r="0.8">
          <stop offset="0" stopColor={I.teal} />
          <stop offset="0.6" stopColor={I.water} />
          <stop offset="1" stopColor={I.skyDeep} />
        </radialGradient>
        <radialGradient id="tv-env-chamber">
          <stop offset="0" stopColor={I.glow} />
          <stop offset="0.45" stopColor={I.budGreen} />
          <stop offset="1" stopColor={I.emerald} />
        </radialGradient>
        <GlowDef id="tv-env-pond" colour={I.turquoise} strength={0.45} />
        <GlowDef id="tv-env-lily" colour={I.turquoise} strength={0.7} />
        <GlowDef id="tv-env-lamp-warm" colour={I.amberLight} strength={0.6} />
        <GlowDef id="tv-env-seed" colour={I.budGreen} strength={0.6} />
      </defs>
      <Paths />
      <WhisperingPond alive={world.pondAlive} radiant={world.radiant} animate={animate} />
      <PlantLaboratory lit={world.labLit} animate={animate} />
      <SeedVault awake={world.vaultAwake} animate={animate} />
      {world.vaultAwake || world.awake ? <Moonflower bloomed={world.awake} animate={animate} /> : null}
    </svg>
  )
}
