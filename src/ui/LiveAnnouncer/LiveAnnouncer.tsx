export interface LiveAnnouncerProps {
  message: string
  /** Changes on every announcement, so a repeated line is read again. */
  nonce?: number
}

/**
 * The realm's single polite live region (REQ-R08-03, REQ-R03-14). Character
 * lines, feedback and placement updates all go through it, never through a
 * second region of their own.
 */
export function LiveAnnouncer({ message, nonce = 0 }: LiveAnnouncerProps) {
  return (
    <p role="status" aria-live="polite" data-live-announcer="" className="sr-only">
      <span key={nonce}>{message}</span>
    </p>
  )
}
