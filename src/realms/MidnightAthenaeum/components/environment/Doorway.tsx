import { ATH_INK as I } from '../../content/palette'
import { archPath } from '../art/arch'
import { Glow } from '../art/libraryKit'

/**
 * The grand central doorway under the sigil. When the Letter Hunt is done,
 * the great doors open a hand's width and warm light spills out (the "first
 * magic door").
 */
export function Doorway({ open }: { open: boolean }) {
  return (
    <g data-doorway="">
      {/* The door frame: carved wood with a gold edge */}
      <path d={`${archPath(800, 664, 196, 296)} Z`} fill={I.woodDark} />
      {open ? <Glow x={800} y={560} r={110} colour={I.glow} strength={0.75} /> : null}
      <path d={`${archPath(800, 660, 150, 262)} Z`} fill={open ? I.glow : I.stoneShadow} opacity={open ? 0.85 : 1} />
      <g data-magic-door={open ? 'open' : 'closed'}>
        <path
          d="M725 660 V490 Q725 398 800 398 V660 Z"
          fill={I.wood}
          stroke={I.gold}
          strokeWidth="2"
          style={{ transform: open ? 'scaleX(0.82)' : 'none', transformOrigin: '725px 560px', transition: 'transform 1.2s ease-out' }}
        />
        <path
          d="M875 660 V490 Q875 398 800 398 V660 Z"
          fill={I.wood}
          stroke={I.gold}
          strokeWidth="2"
          style={{ transform: open ? 'scaleX(0.82)' : 'none', transformOrigin: '875px 560px', transition: 'transform 1.2s ease-out' }}
        />
        {[452, 520, 588].map((y) => (
          <g key={`band-${String(y)}`} opacity="0.7">
            <path d={`M732 ${String(y)} H868`} stroke={I.woodDark} strokeWidth="5" />
            <circle cx="740" cy={y} r="2.6" fill={I.gold} />
            <circle cx="860" cy={y} r="2.6" fill={I.gold} />
          </g>
        ))}
      </g>
      <path d={archPath(800, 664, 196, 296)} fill="none" stroke={I.gold} strokeWidth="3" opacity="0.65" />
      {/* Two low steps */}
      <path d="M690 664 H910 L920 676 H680 Z" fill={I.stoneLight} />
      <path d="M672 676 H928 L938 690 H662 Z" fill={I.stone} />
    </g>
  )
}
