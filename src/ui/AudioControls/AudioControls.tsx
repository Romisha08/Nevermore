import { useAudio } from '@/hooks/useAudio'

export interface AudioControlsProps {
  className?: string
}

export function AudioControls({ className = '' }: AudioControlsProps) {
  const { globalMuted, toggleMute } = useAudio()

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-label={globalMuted ? 'Unmute all sounds' : 'Mute all sounds'}
      aria-pressed={globalMuted}
      className={[
        'fixed bottom-space-5 right-space-5',
        'min-h-touch-min min-w-touch-min',
        'flex items-center justify-center',
        'rounded-full',
        'bg-night-elevated/80 backdrop-blur-sm',
        'text-ghost-white',
        'hover:bg-night-surface/90',
        'transition-colors duration-200',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon-purple',
        !globalMuted ? 'animate-glow-pulse' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ zIndex: 50 }}
    >
      {globalMuted ? <MutedIcon /> : <UnmutedIcon />}
    </button>
  )
}

function UnmutedIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  )
}

function MutedIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  )
}
