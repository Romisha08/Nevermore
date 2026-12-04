import type { Ref } from 'react'

import type { SfxEvent } from '@core/types/audio'
import { useAudio } from '@/hooks/useAudio'

export interface ButtonProps {
  /** Optional ref to the underlying <button>, e.g. to move focus to it (React 19 ref prop) */
  ref?: Ref<HTMLButtonElement>
  label: string
  onClick: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'ghost'
  sfxEvent?: SfxEvent
  className?: string
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: [
    'bg-lantern-amber text-ink-black font-ui font-bold',
    'rounded-full px-space-6',
    'shadow-lg',
    'hover:bg-lantern-amber-light hover:scale-[1.02]',
    'active:scale-[0.98]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
    'transition-all duration-150 ease-out',
  ].join(' '),
  secondary: [
    'bg-night-elevated text-parchment-light font-ui font-semibold',
    'rounded-full px-space-6',
    'border-2 border-moon-purple',
    'hover:bg-night-surface hover:scale-[1.02]',
    'active:scale-[0.98]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
    'transition-all duration-150 ease-out',
  ].join(' '),
  ghost: [
    'bg-transparent text-parchment-light font-ui font-semibold',
    'rounded-full px-space-5',
    'hover:text-parchment-pale hover:scale-[1.02]',
    'active:scale-[0.98]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
    'transition-all duration-150 ease-out',
  ].join(' '),
}

export function Button({
  ref,
  label,
  onClick,
  disabled = false,
  variant = 'primary',
  sfxEvent = 'ui.button-click',
  className = '',
}: ButtonProps) {
  const { playSfx } = useAudio()

  function handleClick() {
    if (!disabled) {
      playSfx(sfxEvent)
      onClick()
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={[
        'min-h-touch-min min-w-touch-min',
        'inline-flex items-center justify-center',
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-disabled={disabled}
    >
      {label}
    </button>
  )
}
