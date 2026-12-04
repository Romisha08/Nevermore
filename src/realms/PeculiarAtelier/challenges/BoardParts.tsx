import { HUB_INK as I } from '../content/palette'

// Small shared pictures for the Atelier close-ups. Decorative (aria-hidden); every control that
// uses one also carries its words.

/** A numbered marker for the wordless demo: 1 on the piece, 2 on where it goes. */
export function DemoBadge({ step }: { step: 1 | 2 }) {
  return (
    <span
      aria-hidden="true"
      data-demo-step={step}
      className="pointer-events-none absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full font-ui text-body-sm font-extrabold"
      style={{ background: I.amberLight, color: I.night, boxShadow: `0 0 0 3px ${I.copper}` }}
    >
      {step}
    </span>
  )
}

/** Whistle, the teapot steam bot, perched on a control he is helping with (hint step 3). */
export function WhistleBadge() {
  return (
    <span aria-hidden="true" data-whistle-helps="" className="pointer-events-none absolute -left-3 -top-4">
      <svg width="30" height="28" viewBox="0 0 48 44">
        <path d="M6 24 C4 8 36 8 34 24 C34 38 6 38 6 24 Z" fill={I.copper} stroke={I.copperDark} strokeWidth="2" />
        <path d="M34 20 L46 10" stroke={I.copper} strokeWidth="5" strokeLinecap="round" />
        <circle cx="15" cy="22" r="2.6" fill={I.night} />
        <circle cx="25" cy="22" r="2.6" fill={I.night} />
        <ellipse cx="44" cy="4" rx="5" ry="3.5" fill={I.cream} opacity="0.8" />
      </svg>
    </span>
  )
}
