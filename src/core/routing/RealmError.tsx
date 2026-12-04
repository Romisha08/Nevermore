import { useNavigate } from 'react-router-dom'

import { Button } from '@ui/Button'

/**
 * The route's error view (design §3.4): a realm chunk that fails to load
 * (offline, for example) or a realm that throws. Never a blank screen, never
 * scary wording, and one way out.
 */
export function RealmError() {
  const navigate = useNavigate()
  return (
    <main
      data-realm-error=""
      className="flex h-dvh w-full flex-col items-center justify-center gap-space-5 bg-night-deep px-space-5 text-center"
    >
      <h1 className="font-display text-heading text-parchment-light">This kingdom is sleeping</h1>
      <p className="font-body text-body text-parchment-light">Let&rsquo;s go back to the map.</p>
      <Button
        label="Back to the Atlas"
        variant="secondary"
        onClick={() => {
          void navigate('/atlas')
        }}
      />
    </main>
  )
}
