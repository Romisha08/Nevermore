/** Shared look for the large explorer cards: at least 56 px (touch-comfortable), REQ-P09-02. */
export const CARD_CLASS = [
  'flex w-[156px] min-h-touch-comfortable min-w-touch-comfortable flex-col items-center gap-space-3',
  'rounded-2xl border-2 border-parchment-dark bg-night-surface px-space-4 py-space-5',
  'font-ui text-[20px] font-semibold leading-tight text-parchment-light',
].join(' ')

export const CARD_INTERACTIVE =
  'transition-transform duration-150 ease-out hover:scale-[1.03] hover:border-lantern-amber-light hover:bg-night-elevated'
