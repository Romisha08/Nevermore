import type { ReactNode } from 'react'
import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@ui/Button'
import { Transition } from '@ui/Transition'
import { useAudio } from '@/hooks/useAudio'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  playSfxOnOpen?: boolean
  playSfxOnClose?: boolean
  className?: string
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  playSfxOnOpen = true,
  playSfxOnClose = true,
  className = '',
}: ModalProps) {
  const titleId = useId()
  const { playSfx } = useAudio()

  // Play open SFX when modal transitions to open
  useEffect(() => {
    if (isOpen && playSfxOnOpen) {
      playSfx('ui.modal-open')
    }
  }, [isOpen, playSfxOnOpen, playSfx])

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (playSfxOnClose) playSfx('ui.modal-close')
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, playSfx, playSfxOnClose])

  if (!isOpen) return null

  const handleBackdropClick = () => {
    if (playSfxOnClose) playSfx('ui.modal-close')
    onClose()
  }

  const handleCloseButton = () => {
    if (playSfxOnClose) playSfx('ui.modal-close')
    onClose()
  }

  return createPortal(
    // Backdrop — role="presentation" so it carries no semantic meaning.
    // aria-hidden must NOT be set here; it would hide the dialog from screen readers.
    <div
      role="presentation"
      className="fixed inset-0 flex items-center justify-center p-space-5"
      style={{ zIndex: 30, backgroundColor: 'rgba(13, 10, 26, 0.75)' }}
      onClick={handleBackdropClick}
    >
      {/* Modal panel — stop click propagation so clicks inside don't close */}
      <Transition>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          className={[
            'relative w-full max-w-lg',
            'bg-parchment-pale rounded-2xl shadow-2xl',
            'overflow-hidden',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={(e) => {
            e.stopPropagation()
          }}
        >
          {/* Title bar */}
          {title && (
            <div className="bg-night-elevated px-space-5 py-space-3 flex items-center justify-between">
              <h2 id={titleId} className="font-display text-parchment-light text-heading">
                {title}
              </h2>
              <Button
                label="×"
                onClick={handleCloseButton}
                variant="ghost"
                sfxEvent="ui.modal-close"
                className="text-parchment-light text-xl min-h-[36px] min-w-[36px] leading-none"
              />
            </div>
          )}

          {/* Content */}
          <div className="p-space-6">{children}</div>

          {/* Close button for modals without a title */}
          {!title && (
            <button
              type="button"
              onClick={handleCloseButton}
              className="absolute top-space-3 right-space-3 text-ink-black hover:text-night-mid transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label="Close modal"
            >
              ×
            </button>
          )}
        </div>
      </Transition>
    </div>,
    document.body,
  )
}
