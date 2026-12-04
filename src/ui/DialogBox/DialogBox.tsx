import { Button } from '@ui/Button'

export interface DialogBoxProps {
  text: string
  speakerName?: string
  onClose?: () => void
  className?: string
}

export function DialogBox({ text, speakerName = 'Morrow', onClose, className = '' }: DialogBoxProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'relative rounded-xl p-space-5',
        'bg-parchment-pale border border-parchment-dark',
        'shadow-lg',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Speaker name */}
      <p
        className="font-display text-moon-purple text-body-sm font-bold uppercase tracking-widest mb-space-2"
        aria-label={`Speaker: ${speakerName}`}
      >
        {speakerName}
      </p>

      {/* Dialog text */}
      <p className="font-body text-ink-black text-body leading-relaxed">{text}</p>

      {/* Close button — only rendered when onClose is provided */}
      {onClose && (
        <div className="mt-space-3 flex justify-end">
          <Button
            label="×"
            onClick={onClose}
            variant="ghost"
            sfxEvent="ui.modal-close"
            className="text-ink-black min-h-[36px] min-w-[36px] text-xl leading-none"
          />
        </div>
      )}
    </div>
  )
}
