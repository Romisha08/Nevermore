import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// Mock useAudio so Button doesn't try to load Howler in tests
vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({ playSfx: vi.fn() }),
}))

import { Button } from './Button'

describe('Button', () => {
  it('renders with the provided label', () => {
    render(<Button label="Begin" onClick={() => {}} />)
    expect(screen.getByText('Begin')).toBeInTheDocument()
  })

  it('calls onClick when clicked', async () => {
    const handleClick = vi.fn()
    render(<Button label="Go" onClick={handleClick} />)
    await userEvent.click(screen.getByText('Go'))
    expect(handleClick).toHaveBeenCalledOnce()
  })

  it('does not call onClick when disabled is true', async () => {
    const handleClick = vi.fn()
    render(<Button label="Go" onClick={handleClick} disabled />)
    await userEvent.click(screen.getByText('Go'))
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('has the disabled attribute when disabled prop is true', () => {
    render(<Button label="Go" onClick={() => {}} disabled />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('forwards a ref to the <button> so focus can be moved to it', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref} label="Enter the Society" onClick={() => {}} />)

    const button = screen.getByRole('button', { name: 'Enter the Society' })
    expect(ref.current).toBe(button)

    ref.current?.focus()
    expect(document.activeElement).toBe(button)
  })
})
