import { SESSION_PROFILE_KEY } from './types'

// The explorer chosen in this browser session (REQ-P07-06). sessionStorage
// ends with the tab, so the next visit asks again. Errors are ignored.

export function getSessionProfile(): string | null {
  try {
    return sessionStorage.getItem(SESSION_PROFILE_KEY)
  } catch {
    return null
  }
}

export function setSessionProfile(id: string): void {
  try {
    sessionStorage.setItem(SESSION_PROFILE_KEY, id)
  } catch {
    // In-memory choice still works for this page.
  }
}

export function clearSessionProfile(): void {
  try {
    sessionStorage.removeItem(SESSION_PROFILE_KEY)
  } catch {
    // Nothing to do.
  }
}
