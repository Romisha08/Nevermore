/**
 * A dark band across the top of a room, so the activity title, round dots and
 * instruction keep their contrast whatever the room's colours are.
 */
export function TopShade({ colour, id }: { colour: string; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour} stopOpacity="0.95" />
          <stop offset="0.55" stopColor={colour} stopOpacity="0.8" />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="380" fill={`url(#${id})`} />
    </g>
  )
}
