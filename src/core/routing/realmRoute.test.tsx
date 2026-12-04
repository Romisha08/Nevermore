import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import { lazy } from 'react'
import type { ComponentType } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, RouterProvider, Routes, createMemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { REALM_IDS } from '@core/types/realm'

// Spec 04 task 1.4: the new realm route. Howler and Framer Motion are mocked.
vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

const { RealmRoute } = await import('./RealmRoute')
const { RealmError } = await import('./RealmError')
const stubs = await import('./RouteStubs')

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

// Navigation is tested with MemoryRouter, as the Spec 01–03 tests do: in jsdom,
// data routers build fetch Requests whose AbortSignal Node rejects.
function renderRoute(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/realm/:realmId" element={<RealmRoute />} />
        <Route path="/atlas" element={<p>Atlas page</p>} />
      </Routes>
      <Where />
    </MemoryRouter>,
  )
}

const where = () => screen.getByTestId('where').textContent

beforeEach(() => {
  useProgressStore.getState().resetProgress()
})

afterEach(() => {
  cleanup()
})

describe('/realm/:realmId (REQ-R01)', () => {
  it.each(REALM_IDS)('opens %s: loading view first, then the realm scene', async (id) => {
    renderRoute(`/realm/${id}`)
    expect(screen.getByRole('status')).toHaveTextContent('Opening the kingdom')
    // A built realm loads a larger module graph than a placeholder, so allow it more time.
    expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toBeInTheDocument()
    // Each realm shows its placeholder until its own phase replaces it with the realm scene.
    expect(document.querySelector(`[data-realm-placeholder="${id}"], [data-realm="${id}"]`)).not.toBeNull()
  })

  it.each(['atlas', 'not-a-realm', 'Hollow-Hearth'])('sends an unknown id (%s) back to the Atlas', async (id) => {
    renderRoute(`/realm/${id}`)
    expect(await screen.findByText('Atlas page')).toBeInTheDocument()
    expect(where()).toBe('/atlas')
  })

  it('records the visit once on a direct page load', async () => {
    const spy = vi.spyOn(useProgressStore.getState(), 'markVisited')
    renderRoute('/realm/clockwork-crypt')
    await screen.findByRole('heading', { level: 1 })
    expect(useProgressStore.getState().realms['clockwork-crypt'].visited).toBe(true)
    spy.mockRestore()
  })

  it('does not record the visit again when arriving from the Atlas', async () => {
    useProgressStore.getState().markVisited('hollow-hearth')
    const first = useProgressStore.getState().realms['hollow-hearth'].unlockedAt
    const markVisited = vi.fn()
    useProgressStore.setState({ markVisited })
    renderRoute('/realm/hollow-hearth')
    await screen.findByRole('heading', { level: 1 })
    expect(markVisited).not.toHaveBeenCalled()
    expect(useProgressStore.getState().realms['hollow-hearth'].unlockedAt).toBe(first)
  })

  it('shows the gentle error view when a realm chunk fails to load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const failing = lazy<ComponentType>(() => Promise.reject(new Error('offline')))
    const scenes = Object.fromEntries(REALM_IDS.map((id) => [id, failing])) as NonNullable<
      Parameters<typeof RealmRoute>[0]['scenes']
    >
    // The router's errorElement catches the failed chunk; no navigation happens here.
    const router = createMemoryRouter(
      [{ path: '/realm/:realmId', element: <RealmRoute scenes={scenes} />, errorElement: <RealmError /> }],
      { initialEntries: ['/realm/peculiar-atelier'] },
    )
    render(<RouterProvider router={router} />)
    expect(await screen.findByRole('heading', { name: 'This kingdom is sleeping' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    vi.mocked(console.error).mockRestore()
  })

  it('the error view\u2019s Back button goes to the Atlas', async () => {
    render(
      <MemoryRouter initialEntries={['/realm/peculiar-atelier']}>
        <Routes>
          <Route path="/realm/:realmId" element={<RealmError />} />
          <Route path="/atlas" element={<p>Atlas page</p>} />
        </Routes>
        <Where />
      </MemoryRouter>,
    )
    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Back to the Atlas' }))
    })
    expect(where()).toBe('/atlas')
  })
})

describe('legacy RealmStub (REQ-R01-06)', () => {
  it('is still exported', () => {
    expect(typeof stubs.RealmStub).toBe('function')
  })

  it('is mentioned only in RouteStubs.tsx and test files', () => {
    const root = resolve(process.cwd(), 'src')
    const files: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(ts|tsx)$/.test(name)) files.push(p)
      }
    }
    walk(root)
    const offenders = files
      .filter((f) => !/\.test\.(ts|tsx)$/.test(f))
      .filter((f) => !f.endsWith(`${sep}RouteStubs.tsx`))
      .filter((f) => readFileSync(f, 'utf8').includes('RealmStub'))
      .map((f) => relative(root, f))
    expect(offenders).toEqual([])
  })
})
