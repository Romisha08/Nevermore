export interface AtlasLiveRegionProps {
  message: string
}

/** A visually hidden polite announcement of the selected kingdom (design §5.2, REQ-A06-06). Always mounted. */
export function AtlasLiveRegion({ message }: AtlasLiveRegionProps) {
  return (
    <p data-atlas-live="" role="status" aria-live="polite" className="sr-only">
      {message}
    </p>
  )
}
