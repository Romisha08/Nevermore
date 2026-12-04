import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({ playSfx: vi.fn() }),
}))

import { DialogBox } from './DialogBox'

describe('DialogBox', () => {
  it('renders the provided text', () => {
    render(<DialogBox text="Welcome to Nevermore!" />)
    expect(screen.getByText('Welcome to Nevermore!')).toBeInTheDocument()
  })

  it('renders "Morrow" as the speaker name when speakerName is not provided', () => {
    render(<DialogBox text="Hello" />)
    expect(screen.getByText('Morrow')).toBeInTheDocument()
  })

  it('renders the custom speakerName when provided', () => {
    render(<DialogBox text="Hello" speakerName="The Atlas" />)
    expect(screen.getByText('The Atlas')).toBeInTheDocument()
  })

  it('does not render a close button when onClose is not provided', () => {
    render(<DialogBox text="Hello" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders a close button and calls onClose when it is clicked', async () => {
    const handleClose = vi.fn()
    render(<DialogBox text="Hello" onClose={handleClose} />)
    const closeBtn = screen.getByRole('button')
    expect(closeBtn).toBeInTheDocument()
    await userEvent.click(closeBtn)
    expect(handleClose).toHaveBeenCalledOnce()
  })
})
