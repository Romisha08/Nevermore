import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import { interactiveOutline } from '@core/realm/contrast'
import { useRealmMotion } from '@core/realm/hooks/useRealmMotion'
import { useFrameMonitor } from '@core/realm/performance'
import { soundscapeFor } from '@core/realm/soundscape'
import type { RealmSceneSpec } from '@core/realm/types'
import { LightingRig } from '@ui/LightingRig'
import { LiveAnnouncer } from '@ui/LiveAnnouncer'
import { FinaleLayer } from '@ui/FinaleLayer'
import { HOME_CAMERA, ParallaxStage } from '@ui/ParallaxStage'
import type { HotspotState } from '@ui/Hotspot'
import type { LanternState } from '@ui/ProgressLanterns'
import { RealmTransitionShell } from '@ui/RealmTransitionShell'
import { Transition } from '@ui/Transition'
import { useSoundscape } from '@/hooks/useSoundscape'

import { ActivityHost } from './ActivityHost'
import { BubbleHost } from './BubbleHost'
import { PlayPlane } from './PlayPlane'
import { RealmHud } from './RealmHud'
import { ARRIVAL_CAMERA, FOCUS_MS, SETTLE_MS } from './shellCamera'
import { useCameraMover } from './useCameraMover'
import { useRealmShell } from './useRealmShell'

export interface RealmShellProps {
  spec: RealmSceneSpec
}

/**
 * Everything realms share and nothing that makes them look alike (design
 * §3.6). The realm's spec supplies the environment, character, transition,
 * finale and activity views; the shell supplies progress, sound, camera,
 * navigation, feedback and accessibility.
 */
export function RealmShell({ spec }: RealmShellProps) {
  const { config } = spec
  const { still, detail, paused, toggleStill } = useRealmMotion()
  useFrameMonitor(detail === 'full' && !still)
  const [live, setLive] = useState({ message: '', nonce: 0 })
  const announce = useCallback((message: string) => {
    setLive((l) => ({ message, nonce: l.nonce + 1 }))
  }, [])
  const shell = useRealmShell(spec, still, announce)
  const { progress } = shell
  useSoundscape(soundscapeFor(config, progress.level, spec.restoredAmbience))

  const cameraRef = useRef<HTMLDivElement>(null)
  const characterRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moveCamera = useCameraMover(cameraRef, ARRIVAL_CAMERA, still)
  const open = spec.activities.find((a) => a.id === shell.openId) ?? null

  // Settle on arrival, focus an activity, and come back home when it closes.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (shell.entering) return
    if (open) {
      moveCamera({ x: open.focus.x, y: open.focus.y, zoom: open.focus.zoom }, FOCUS_MS)
      headingRef.current?.focus()
      wasOpen.current = true
    } else {
      moveCamera(HOME_CAMERA, wasOpen.current ? FOCUS_MS : SETTLE_MS)
      wasOpen.current = false
    }
  }, [shell.entering, open, moveCamera])

  const stateOf = useCallback(
    (id: string): HotspotState => (progress.completed.has(id) ? 'done' : progress.discovered.includes(id) ? 'discovered' : 'rest'),
    [progress.completed, progress.discovered],
  )
  const lantern = (s: HotspotState): LanternState => (s === 'done' ? 'lit' : s === 'discovered' ? 'outlined' : 'dim')
  const items = spec.activities.map((a) => ({ id: a.id, title: a.title, hook: a.hook, state: lantern(stateOf(a.id)) }))
  // At most three things glint for attention at once (REQ-R06-05): the untried activities.
  const attention = useMemo(() => new Set(spec.activities.filter((a) => stateOf(a.id) === 'rest').map((a) => a.id).slice(0, 3)), [spec.activities, stateOf])
  const outline = interactiveOutline(config.colorPalette)
  const blocked = shell.entering || shell.finale || shell.openId !== null || shell.leaving
  const View = open ? spec.views[open.id] : undefined

  const stage = (
    <ParallaxStage palette={spec.palette} detail={detail} still={still} paused={paused} camera={ARRIVAL_CAMERA} cameraRef={cameraRef}>
      <spec.Environment
        completed={progress.completed}
        level={progress.level}
        focusId={shell.openId}
        revealing={shell.revealing}
        poke={shell.poke}
        detail={detail}
        still={still}
        paused={paused}
      />
      <LightingRig config={spec.lighting} animate={detail === 'full' && !still} />
      <PlayPlane
        spec={spec}
        stateOf={stateOf}
        attention={attention}
        outline={outline}
        pose={shell.pose}
        look={shell.look}
        detail={detail}
        still={still}
        blocked={blocked}
        characterRef={characterRef}
        onOpen={shell.open}
        onCharacter={shell.speech.repeat}
        onCuriosity={shell.touchCuriosity}
      />
    </ParallaxStage>
  )

  return (
    <Transition>
      <main aria-label={config.name} data-realm={config.id} className="relative h-dvh w-full overflow-hidden bg-night-deep">
        <RealmHud
          name={config.name}
          items={items}
          still={still}
          blocked={blocked}
          finaleSeen={progress.finaleSeen}
          onBack={shell.leave}
          onToggleStill={toggleStill}
          onOpen={shell.open}
          onReplayFinale={shell.replayFinale}
          stage={stage}
          activityOpen={open !== null}
          toolbarExtra={spec.ToolbarExtra ? <spec.ToolbarExtra blocked={blocked} still={still} detail={detail} /> : null}
        />
        {open && View ? (
          <div className="absolute inset-x-0 bottom-0 top-[64px] z-overlay">
            <ActivityHost
              key={open.id}
              realmId={config.id}
              definition={open}
              View={View}
              completedBefore={progress.completed.has(open.id)}
              still={still}
              glyph={spec.successGlyph ?? 'star'}
              character={shell.character}
              announce={announce}
              headingRef={headingRef}
              onExit={shell.close}
              onComplete={() => {
                shell.complete(open.id)
              }}
            />
          </div>
        ) : null}
        <BubbleHost line={shell.speech.line} speaker={spec.characterName} accent={outline} anchorRef={characterRef} onDismiss={shell.speech.dismiss} />
        {shell.curiosity ? (
          <p data-curiosity-caption="" className="pointer-events-none absolute bottom-[76px] left-1/2 z-overlay max-w-[70vw] -translate-x-1/2 rounded-full border-2 border-lantern-amber-light bg-night-surface px-space-4 py-space-2 text-center font-body text-body text-parchment-light">
            {shell.curiosity}
          </p>
        ) : null}
        <LiveAnnouncer message={live.message} nonce={live.nonce} />
        {shell.entering ? <RealmTransitionShell Transition={spec.Transition} still={still} onDone={shell.finishEntry} maxMs={spec.entryMaxMs} /> : null}
        {shell.finale ? <FinaleLayer Finale={spec.Finale} captions={spec.finaleCaptions} still={still} onDone={shell.endFinale} announce={announce} /> : null}
        {shell.leaving ? (
          <motion.div
            aria-hidden="true"
            data-realm-leaving=""
            className="pointer-events-none fixed inset-0 z-modal bg-night-deep"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          />
        ) : null}
      </main>
    </Transition>
  )
}
