import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

const mockToggleMute = vi.fn()
let mockMuted = false

vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({
    globalMuted: mockMuted,
    toggleMute: mockToggleMute,
  }),
}))

import { AudioControls } from './AudioControls'

describe('AudioControls', () => {
  it('renders with aria-label "Mute all sounds" when not muted', () => {
    mockMuted = false
    render(<AudioControls />)
    expect(screen.getByRole('button', { name: 'Mute all sounds' })).toBeInTheDocument()
  })

  it('calls toggleMute when clicked', async () => {
    mockMuted = false
    render(<AudioControls />)
    await userEvent.click(screen.getByRole('button'))
    expect(mockToggleMute).toHaveBeenCalledOnce()
  })

  it('renders with aria-label "Unmute all sounds" when muted', () => {
    mockMuted = true
    render(<AudioControls />)
    expect(screen.getByRole('button', { name: 'Unmute all sounds' })).toBeInTheDocument()
  })
})
