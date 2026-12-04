import { WILDS_INK } from '../../content/palette'

// Placeholder pictures for the forest objects, one simple shape each (24×24).
// Each picture sits on a card with the object's name; colour is never the
// only way to tell them apart. Final art replaces these (design §2.5).

type Part = [d: string, fill: string]

const I = WILDS_INK
const ART: Record<string, Part[]> = {
  acorn: [['M6 10h12a6 6 0 0 1-12 0z', I.amber], ['M6 10c0-4 12-4 12 0z', I.stone]],
  apple: [['M12 7c-6-3-9 3-7 8s5 6 7 4c2 2 5 1 7-4s-1-11-7-8z', I.amber], ['M12 7c0-2 1-3 3-4', I.moss]],
  leaf: [['M5 19C5 10 11 4 20 4c0 9-6 15-15 15z', I.moss]],
  'pine-cone': [['M12 3c5 4 6 10 0 18-6-8-5-14 0-18z', I.stone], ['M8 10h8M7 14h10', I.night]],
  stick: [['M4 19 20 5M12 12l3 4', I.stone]],
  'pond-lily': [['M12 6a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', I.moss], ['M12 14 12 6', I.night]],
  pebble: [['M5 15c0-5 4-8 8-8s6 4 6 7-3 5-7 5-7-1-7-4z', I.ghost]],
  'snail-shell': [['M12 4a8 8 0 1 1-8 8 6 6 0 0 1 6-6 4 4 0 0 1 4 4 2 2 0 0 1-2 2', I.stone]],
  feather: [['M18 3C9 6 6 13 6 21c4-4 10-8 12-18zM6 21l8-10', I.ghost]],
  butterfly: [['M12 12C8 4 3 6 4 11s6 3 8 1c2 2 7 4 8-1s-4-7-8 1zM12 8v10', I.runeLight]],
  ladybird: [['M12 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14z', I.amber], ['M12 6v14M9 11h.1M15 14h.1', I.night]],
  toadstool: [['M3 12a9 7 0 0 1 18 0z', I.amber], ['M10 12h4v8h-4z', I.paper]],
  mushroom: [['M4 12a8 6 0 0 1 16 0z', I.stone], ['M10 12h4v8h-4z', I.paper]],
  berry: [['M12 9a5 5 0 1 1 0 10 5 5 0 0 1 0-10z', I.amber], ['M12 9 14 5', I.moss]],
  clover: [['M12 12a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zM12 12a3.5 3.5 0 1 1-6 3 3.5 3.5 0 0 1 6-3zM12 12a3.5 3.5 0 1 0 6 3 3.5 3.5 0 0 0-6-3zM12 14v7', I.moss]],
  bell: [['M6 17c1-2 1-5 1-7a5 5 0 0 1 10 0c0 2 0 5 1 7zM10 19a2 2 0 0 0 4 0', I.gold]],
  key: [['M8 8a4 4 0 1 1 0 .1zM11 10l9 9M17 16l2-2M15 14l2-2', I.gold]],
  lantern: [['M8 6h8v12H8zM10 3h4v3h-4zM12 9v6', I.gold]],
  ball: [['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', I.amber], ['M4 12h16M12 4c3 3 3 13 0 16', I.paper]],
  moss: [['M3 18c2-5 5-7 9-7s7 2 9 7z', I.moss], ['M7 14v-3M12 11V8M17 14v-3', I.mossLight]],
}

/** The object's picture. Decorative: its card button carries the name. */
export function ObjectArt({ id, size = 40 }: { id: string; size?: number }) {
  const parts = ART[id] ?? [['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', I.stone]]
  return (
    <svg aria-hidden="true" data-object-art={id} viewBox="0 0 24 24" width={size} height={size}>
      {parts.map(([d, colour], i) => (
        <path key={`p-${String(i)}`} d={d} fill={i === 0 ? colour : 'none'} stroke={colour} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  )
}
