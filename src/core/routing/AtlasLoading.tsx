// The Atlas loading screen (Spec 03 design §7.4). Shown while the lazy Atlas
// chunk loads. CSS only and tiny, so it lives in the main bundle.

export function AtlasLoading() {
  return (
    <main className="flex h-dvh w-full flex-col items-center justify-center gap-space-5 bg-night-deep">
      <div
        aria-hidden="true"
        className="h-[72px] w-[72px] rounded-full animate-glow-pulse"
        style={{
          background:
            'radial-gradient(closest-side, rgba(255, 207, 122, 0.95), rgba(244, 168, 50, 0.55) 45%, rgba(244, 168, 50, 0) 100%)',
        }}
      />
      <p role="status" className="font-ui text-body text-parchment-light">
        Opening the Atlas…
      </p>
    </main>
  )
}
