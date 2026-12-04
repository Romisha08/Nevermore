import { VillagerFigure } from '../../characters/VillagerFigure'
import { HEARTH_INK as I } from '../../content/palette'
import { HUB } from '../art/artIds'
import { DUSK_INKS } from '../art/inks'
import { FlowerBed, GasLamp, IronBench, IronRailing, Signpost, TwistedTree } from '../art/Scenery'
import { VictorianHouse } from '../art/VictorianHouse'
import type { HearthWorld } from './world'

// The village square (design §5.6, L3): a cobbled plaza with an ornate fountain, benches, flower
// beds, iron railings and a signpost; the bakery with its fireplace; the two houses with a path
// between them; and the lamp post with its notice board at the square's centre.

const SVG = { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', className: 'absolute inset-0 h-full w-full' } as const
const K = DUSK_INKS
const BLOOMS = [I.dustyRose, I.candle, I.parchmentMid, I.rose] as const

export interface SquareProps {
  world: HearthWorld
  animate: boolean
  still: boolean
  /** A short fade while a reveal plays. */
  fade: string
}

export function Square({ world, animate, still, fade }: SquareProps) {
  return (
    <svg {...SVG} data-hh-square="">
      <defs>
        <radialGradient id="hh-plaza-light" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor={I.glow} stopOpacity="0.22" />
          <stop offset="1" stopColor={I.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <TwistedTree x={210} base={600} h={230} k={K} seed={8} />
      <TwistedTree x={1430} base={600} h={250} k={K} lean={-1} seed={9} />
      {/* The cobbled plaza with its kerb */}
      <ellipse cx="800" cy="626" rx="640" ry="112" fill={`url(#${HUB}-cobbles)`} />
      <ellipse cx="800" cy="626" rx="640" ry="112" fill="url(#hh-plaza-light)" />
      <ellipse cx="800" cy="626" rx="640" ry="112" fill="none" stroke={I.stoneLight} strokeOpacity="0.5" strokeWidth="5" strokeDasharray="16 5" />
      <IronRailing x0={250} x1={410} base={600} h={44} k={K} />
      <IronRailing x0={1150} x1={1384} base={664} h={50} k={K} gap={[1192, 1248]} />
      <Bakery lit={world.bakeryLit} animate={animate} still={still} fade={fade} />
      <SquareHouses lit={world.housesLit} still={still} fade={fade} />
      <LampAndBoard lit={world.fountainFlowing || world.awake} />
      <FlowerBed cx={370} cy={650} rx={70} k={K} blooms={BLOOMS} />
      <FlowerBed cx={1290} cy={700} rx={60} k={K} blooms={BLOOMS} />
      <Signpost x={300} base={668} k={K} />
      <Fountain flowing={world.fountainFlowing} animate={animate} />
    </svg>
  )
}

/** The bakery: its shop window and door light up and Mabel waves once `what-are-they-feeling` is done. */
function Bakery({ lit, animate, still, fade }: { lit: boolean; animate: boolean; still: boolean; fade: string }) {
  return (
    <g data-hh-bakery="" data-lit={String(lit)} style={{ transition: fade }}>
      <VictorianHouse
        x={420}
        base={604}
        w={200}
        h={200}
        roof="gable"
        roofH={120}
        lean={-1.5}
        inks={K}
        prefix={HUB}
        timber
        chimneys={[0.78]}
        windows={[
          { x: 0.1, y: 0.56, w: 0.36, h: 0.26, lit },
          { x: 0.16, y: 0.12, w: 0.16, h: 0.22, lit: true, shutters: true, box: true },
          { x: 0.64, y: 0.12, w: 0.16, h: 0.22, lit, shutters: true, box: true },
        ]}
        door={{ x: 0.6, w: 0.24, open: lit, lit }}
        dormer={{ x: 0.5, lit }}
        sign="right"
        ivy="left"
        blooms={BLOOMS}
        seed={31}
      />
      {/* The fireplace glowing through the shop window, with a three-part flame (2.6 s) */}
      {lit ? (
        <g data-hh-fire="">
          {[0, 1, 2].map((k) => (
            <ellipse key={`flame-${String(k)}`} cx={460 + k * 10} cy={566} rx="6" ry={11 - k * 2} fill={k === 1 ? I.amberLight : I.amber} className={animate ? 'animate-realm-flame' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animationDelay: `${String(-k * 0.6)}s` }} />
          ))}
        </g>
      ) : null}
      {lit ? (
        <g data-hh-mabel-wave="">
          <VillagerFigure id="mabel" x={568} y={604} scale={0.42} expression="happy" still={still} />
        </g>
      ) : null}
    </g>
  )
}

/** Two houses in the square with a path between them; their windows light and neighbours share the bench. */
function SquareHouses({ lit, still, fade }: { lit: boolean; still: boolean; fade: string }) {
  return (
    <g data-hh-square-houses="" data-lit={String(lit)} style={{ transition: fade }}>
      <VictorianHouse x={834} base={632} w={74} h={150} roof="steep" lean={-2} inks={K} prefix={HUB} chimneys={[0.3]} windows={[{ x: 0.22, y: 0.12, w: 0.56, h: 0.24, lit, arch: true }, { x: 0.14, y: 0.5, w: 0.3, h: 0.2, lit }]} door={{ x: 0.52, w: 0.34 }} seed={41} />
      <VictorianHouse x={934} base={632} w={78} h={134} roof="gable" lean={2} inks={K} prefix={HUB} timber chimneys={[0.72]} windows={[{ x: 0.18, y: 0.1, w: 0.24, h: 0.24, lit, shutters: true }, { x: 0.58, y: 0.1, w: 0.24, h: 0.24, lit }]} door={{ x: 0.3, w: 0.36 }} ivy="right" seed={42} />
      {/* The little path between them, toward the walk-in-their-shoes spot */}
      <path d="M914 632 L908 690 H936 L928 632 Z" fill={I.stoneLight} opacity="0.55" />
      <IronBench x={560} base={652} w={96} k={K}>
        {lit ? (
          <g data-hh-bench-friends="">
            <VillagerFigure id="wren" x={588} y={640} scale={0.34} expression="happy" still={still} />
            <VillagerFigure id="ferris" x={628} y={640} scale={0.34} expression="happy" flip still={still} />
          </g>
        ) : null}
      </IronBench>
    </g>
  )
}

/** An ornate tiered fountain: a carved basin, a fluted pedestal, an upper bowl and a finial. */
function Fountain({ flowing, animate }: { flowing: boolean; animate: boolean }) {
  const glint = animate ? 'animate-realm-glint' : undefined
  return (
    <g data-hh-fountain={flowing ? 'flowing' : 'dry'}>
      <ellipse cx="1080" cy="664" rx="96" ry="22" fill={I.ink} opacity="0.35" />
      <path d="M990 640 Q992 668 1080 670 Q1168 668 1170 640 Z" fill={`url(#${HUB}-stones)`} stroke={I.stoneDark} strokeWidth="2" />
      <ellipse cx="1080" cy="640" rx="90" ry="18" fill={I.stoneLight} />
      <ellipse cx="1080" cy="641" rx="80" ry="13" fill={flowing ? I.water : I.stone} />
      {flowing ? <ellipse cx="1060" cy="638" rx="34" ry="4" fill={I.waterLight} opacity="0.5" className={glint} /> : null}
      <path d="M1068 640 Q1062 610 1072 586 H1088 Q1098 610 1092 640 Z" fill={I.stoneLight} stroke={I.stoneDark} strokeWidth="1.5" />
      <path d="M1074 636 Q1070 612 1077 590 M1086 636 Q1090 612 1083 590" stroke={I.stoneDark} strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M1040 586 Q1080 604 1120 586 Q1080 578 1040 586 Z" fill={I.stoneLight} stroke={I.stoneDark} strokeWidth="1.5" />
      <path d="M1074 584 Q1072 568 1080 556 Q1088 568 1086 584 Z" fill={I.stoneLight} />
      <circle cx="1080" cy="552" r="6" fill={I.stoneLight} />
      {flowing ? (
        <g data-hh-water="">
          {[-1, 1].map((side) => (
            <path key={`arc-${String(side)}`} d={`M1080 552 Q${String(1080 + side * 28)} 538 ${String(1080 + side * 40)} 588`} fill="none" stroke={I.waterLight} strokeWidth="3" opacity="0.8" className={glint} />
          ))}
          {[-1, 1].map((side) => (
            <path key={`spill-${String(side)}`} d={`M${String(1080 + side * 40)} 590 Q${String(1080 + side * 60)} 604 ${String(1080 + side * 62)} 636`} fill="none" stroke={I.waterLight} strokeWidth="2.5" opacity="0.7" className={glint} style={{ animationDelay: '-1.2s' }} />
          ))}
        </g>
      ) : null}
    </g>
  )
}

/** The lamp post and notice board at the square's centre (the Kindness Choice place). */
function LampAndBoard({ lit }: { lit: boolean }) {
  return (
    <g data-hh-lamp-board="" data-lit={String(lit)}>
      <GasLamp x={792} base={612} h={262} k={K} lit={lit} />
      <path d="M792 440 H806" stroke={I.iron} strokeWidth="3" />
      <rect x="804" y="420" width="62" height="50" rx="4" fill={I.timberLight} stroke={I.timber} strokeWidth="3" />
      <rect x="810" y="426" width="22" height="16" fill={I.parchmentMid} opacity="0.8" transform="rotate(-4 821 434)" />
      <rect x="836" y="430" width="24" height="20" fill={I.parchment} opacity="0.7" transform="rotate(3 848 440)" />
      <path d="M812 452 H858 M812 460 H850" stroke={I.parchmentMid} strokeWidth="2.5" opacity="0.6" />
    </g>
  )
}
