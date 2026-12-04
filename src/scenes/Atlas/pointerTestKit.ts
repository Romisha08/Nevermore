import { fireEvent } from '@testing-library/react'

// Pointer events carrying a pointerType, for tests (not imported by app code).
// jsdom drops pointerType from Testing Library's helpers, so these build the
// native events React listens for: pointerover and pointerout give
// onPointerEnter and onPointerLeave.

function pointerEvent(type: string, pointerType: string): Event {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, composed: true })
  Object.defineProperty(e, 'pointerType', { value: pointerType })
  Object.defineProperty(e, 'pointerId', { value: 1 })
  Object.defineProperty(e, 'isPrimary', { value: true })
  return e
}

export function pointerEnter(el: Element, pointerType = 'mouse'): void {
  fireEvent(el, pointerEvent('pointerover', pointerType))
}

export function pointerLeave(el: Element, pointerType = 'mouse'): void {
  fireEvent(el, pointerEvent('pointerout', pointerType))
}

export function pointerDown(el: Element, pointerType = 'mouse'): void {
  fireEvent(el, pointerEvent('pointerdown', pointerType))
}
