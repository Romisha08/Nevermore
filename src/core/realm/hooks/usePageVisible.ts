import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void): () => void {
  document.addEventListener('visibilitychange', onChange)
  return () => {
    document.removeEventListener('visibilitychange', onChange)
  }
}

const visible = () => document.visibilityState !== 'hidden'

/** False while the tab is hidden, so the stage can pause its loops (REQ-R09-04). */
export function usePageVisible(): boolean {
  return useSyncExternalStore(subscribe, visible, () => true)
}
