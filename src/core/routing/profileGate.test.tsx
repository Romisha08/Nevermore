import { useEffect } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useNavigate, useRoutes } from 'react-router-dom'
import type { NavigateFunction, RouteObject } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  LEGACY_PROGRESS_KEY,
  activateProfile,
  bindProgressStore,
  boundProgressKey,
  removeExplorer,
  useActiveProfile,
} from '@core/profiles'
import { freshDevice, mustCreate, readSaveState, writeSave } from '@core/profiles/profileTestKit'
import { useProgressStore } from '@core/progress/progressStore'

import { endTurnOnOpeningRoutes } from './endTurn'
import { ProfileGate } from './ProfileGate'

vi.mock('howler', async () => ({ Howl: (await import('@/scenes/Atlas/atlasSceneTestKit')).FakeHowl, Howler: { volume: () => 1, mute: () => undefined } }))
vi.mock('framer-motion', async () => (await import('@/scenes/Atlas/atlasSceneTestKit')).framerStub())

const { appRoutes } = await import('./routes')
await import('@/scenes/PlayerSelect')
await import('@/scenes/Atlas')

/** The real /atlas and /realm routes from routes.tsx, with light stand-ins for the Opening and Intro. */
function realRoutes(): RouteObject[] {
  return [
    { path: '/', element: <p>Opening page</p> },
    { path: '/intro', element: <p>Intro page</p> },
    ...appRoutes.filter((r) => r.path === '/atlas' || r.path === '/realm/:realmId'),
  ]
}

/** The real gate around simple pages, for fast journeys. */
function lightRoutes(): RouteObject[] {
  const VisitedHearth = () => {
    const visited = useProgressStore((s) => s.realms['hollow-hearth'].visited)
    return <p>{visited ? 'Hearth visited' : 'Hearth not visited'}</p>
  }
  return [
    { path: '/', element: <p>Opening page</p> },
    { path: '/intro', element: <p>Intro page</p> },
    { path: '/atlas', element: <ProfileGate changeExplorer><p>Atlas page</p><VisitedHearth /></ProfileGate> },
    { path: '/realm/:realmId', element: <ProfileGate><p>Realm page</p></ProfileGate> },
  ]
}

type Listener = (state: { location: { pathname: string } }) => void

/**
 * A declarative MemoryRouter whose location is fed to the same watcher the app
 * attaches to its browser router (data-router navigation in jsdom trips over
 * an AbortSignal mismatch, so it is not used here).
 */
function start(path: string, routes = lightRoutes()) {
  const listeners = new Set<Listener>()
  const watchable = {
    state: { location: { pathname: path } },
    subscribe: (fn: Listener) => {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
  const stop = endTurnOnOpeningRoutes(watchable)
  const nav: { to?: NavigateFunction } = {}
  function Feed() {
    const { pathname } = useLocation()
    nav.to = useNavigate()
    useEffect(() => {
      watchable.state = { location: { pathname } }
      for (const l of listeners) l(watchable.state)
    }, [pathname])
    return null
  }
  function App() {
    return useRoutes(routes)
  }
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={[path]}>
      <Feed />
      <App />
    </MemoryRouter>,
  )
  const router = { navigate: (to: string) => nav.to?.(to), pathname: () => watchable.state.location.pathname }
  return { router, user, stop }
}

type Started = ReturnType<typeof start>['router']
const go = (router: Started, to: string) => act(async () => { await router.navigate(to) })
const settle = () => act(async () => { await vi.dynamicImportSettled() })
const selectionHeading = () => screen.findByRole('heading', { level: 1, name: 'Who\u2019s exploring tonight?' })

beforeEach(async () => {
  await freshDevice()
})

afterEach(() => {
  cleanup()
})

describe('end to end with the real routes', () => {
  it('a new device: selection screen at /atlas, create an explorer, then the Enchanted Atlas', async () => {
    const { user, router } = start('/atlas', realRoutes())
    await selectionHeading()
    expect(router.pathname()).toBe('/atlas')
    await user.type(screen.getByLabelText('Your name or a nickname'), 'Ada')
    await user.click(screen.getByRole('button', { name: 'Start exploring' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'The Enchanted Atlas' }, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Change explorer (Ada)' })).toBeInTheDocument()
    expect(readSaveState(LEGACY_PROGRESS_KEY)?.hasSeenOpening).toBe(true)
  })

  it('a direct kingdom load asks first, then opens the kingdom and records the visit for that explorer only', async () => {
    const ada = mustCreate('Ada', 'moon')
    const ben = mustCreate('Ben', 'star')
    writeSave(ada.storageKey, { hasSeenOpening: true })
    const adaBefore = localStorage.getItem(ada.storageKey)
    const { user } = start('/realm/hollow-hearth', realRoutes())
    await selectionHeading()
    await user.click(screen.getByRole('button', { name: 'Ben, gold star lantern' }))
    expect(await screen.findByRole('status', {}, { timeout: 4000 })).toBeInTheDocument()
    await settle()
    expect((readSaveState(ben.storageKey)?.realms as Record<string, { visited: boolean }>)['hollow-hearth'].visited).toBe(true)
    expect(localStorage.getItem(ada.storageKey)).toBe(adaBefore)
  })
})

describe('journeys through the gate', () => {
  it('returning from a kingdom and refreshing keep the explorer; no second selection', async () => {
    const ada = mustCreate('Ada', 'moon')
    await activateProfile(ada)
    const { router } = start('/atlas')
    expect(screen.getByText('Atlas page')).toBeInTheDocument()
    await go(router, '/realm/hollow-hearth')
    expect(screen.getByText('Realm page')).toBeInTheDocument()
    await go(router, '/atlas')
    expect(screen.getByText('Atlas page')).toBeInTheDocument()
  })

  it('a page refresh restores this session\'s explorer before showing the page', async () => {
    const ada = mustCreate('Ada', 'moon')
    const ben = mustCreate('Ben', 'star')
    writeSave(ada.storageKey, { hasSeenOpening: true, realms: { 'hollow-hearth': { visited: true, challengesCompleted: [], unlockedAt: null } } })
    writeSave(ben.storageKey, { hasSeenOpening: true })
    await activateProfile(ada)
    // What a reload looks like: the session remembers Ada, but nothing is loaded yet.
    await bindProgressStore(ben.storageKey)
    useActiveProfile.setState({ id: ada.id, status: 'idle' })
    start('/atlas')
    expect(await screen.findByText('Atlas page')).toBeInTheDocument()
    expect(screen.getByText('Hearth visited')).toBeInTheDocument()
    expect(boundProgressKey()).toBe(ada.storageKey)
  })

  it('reaching the Opening or the Intro ends the turn, so the Atlas asks again', async () => {
    const ada = mustCreate('Ada', 'moon')
    await activateProfile(ada)
    const { router } = start('/atlas')
    expect(screen.getByText('Atlas page')).toBeInTheDocument()
    await go(router, '/intro')
    expect(useActiveProfile.getState().id).toBeNull()
    await go(router, '/atlas')
    expect(await selectionHeading()).toBeInTheDocument()
    await act(async () => { await activateProfile(ada) })
    await go(router, '/')
    await go(router, '/atlas')
    expect(await selectionHeading()).toBeInTheDocument()
  })

  it('"Change explorer" switches to another explorer with their own progress', async () => {
    const ada = mustCreate('Ada', 'moon')
    mustCreate('Ben', 'star')
    writeSave(ada.storageKey, { hasSeenOpening: true, realms: { 'hollow-hearth': { visited: true, challengesCompleted: [], unlockedAt: null } } })
    await activateProfile(ada)
    const { user } = start('/atlas')
    expect(screen.getByText('Hearth visited')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change explorer (Ada)' }))
    await selectionHeading()
    await user.click(screen.getByRole('button', { name: 'Ben, gold star lantern' }))
    expect(await screen.findByText('Hearth not visited')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Change explorer (Ben)' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change explorer (Ben)' }))
    await user.click(await screen.findByRole('button', { name: 'Ada, purple moon lantern' }))
    expect(await screen.findByText('Hearth visited')).toBeInTheDocument()
  })

  it('an explorer removed elsewhere is forgotten, and the selection screen is shown', async () => {
    const ada = mustCreate('Ada', 'moon')
    await activateProfile(ada)
    start('/atlas')
    expect(screen.getByText('Atlas page')).toBeInTheDocument()
    await act(async () => { await removeExplorer(ada.id) })
    expect(await selectionHeading()).toBeInTheDocument()
    expect(useActiveProfile.getState().id).toBeNull()
  })

  it('the Change explorer lantern is not shown inside kingdoms', async () => {
    await activateProfile(mustCreate('Ada', 'moon'))
    start('/realm/hollow-hearth')
    expect(screen.getByText('Realm page')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Change explorer/ })).toBeNull()
  })
})

describe('Change explorer placement (Checkpoint 1 correction)', () => {
  function matchShortLandscape(matches: boolean) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: matches && query.includes('max-height: 500px'),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }))
  }

  /** A stand-in for the Atlas dock, 240 px wide at the left. */
  function DockStub() {
    return (
      <div
        data-atlas-dock=""
        ref={(el) => {
          if (el) el.getBoundingClientRect = () => ({ left: 0, right: 240, top: 0, bottom: 390, width: 240, height: 390, x: 0, y: 0, toJSON: () => ({}) })
        }}
      />
    )
  }

  function dockRoutes(): RouteObject[] {
    return [{ path: '/atlas', element: <ProfileGate changeExplorer><DockStub /><p>Atlas page</p></ProfileGate> }]
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('on short landscape screens, sits just right of the dock instead of over Morrow', async () => {
    matchShortLandscape(true)
    await activateProfile(mustCreate('Ada', 'moon'))
    start('/atlas', dockRoutes())
    const button = screen.getByRole('button', { name: 'Change explorer (Ada)' })
    expect(button.style.left).toBe('252px')
    expect(button.className).toContain('top-space-3')
  })

  it('elsewhere, keeps the top-left corner', async () => {
    matchShortLandscape(false)
    await activateProfile(mustCreate('Ada', 'moon'))
    start('/atlas', dockRoutes())
    const button = screen.getByRole('button', { name: 'Change explorer (Ada)' })
    expect(button.style.left).toBe('')
    expect(button.className).toContain('left-space-3')
  })
})
