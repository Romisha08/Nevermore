import { Suspense, lazy, useRef } from 'react'

import { useProgressStore } from '@core/progress'
import { Transition } from '@ui/Transition'
import { useSoundscape } from '@/hooks/useSoundscape'

import { ATLAS_SOUNDSCAPE } from './atlas.audio'
import { ATLAS_STRINGS } from './atlasContent'
import { gridStyle, isPhonePortrait, useCamera, useStageSize } from './camera'
import { AtlasLiveRegion, AtlasTitle, Dock, KingdomPanel, MapTools, MarkerLayer, MorrowGuide, ScreenFrame, TravelFade } from './components'
import { useAtlasInteractions, useAtlasMotion, useFirstGestureUnlock, useFrameMonitor, useMorrowGuide } from './hooks'
import { SeaBackdrop } from './sea'

// The world art (about 50 images) is its own chunk, so the heading, frame and
// controls appear first and never wait for art (design §7.4).
const WorldView = lazy(() => import('./components/WorldView').then((m) => ({ default: m.WorldView })))

/**
 * The Enchanted Atlas at `/atlas` (Spec 03). The sea fills the viewport; the
 * illustrated world sits in the stage under the camera with real buttons over
 * it; the dock holds the title, Morrow and a kingdom's details; the frame
 * encloses the viewport. Point at a kingdom to see its details; click it to
 * go there. DOM order is the reading order: heading, castle, six kingdoms,
 * dock, map tools; AudioControls (rendered by App) is last.
 */
export function AtlasScene() {
  const layout = useStageSize()
  const motion = useAtlasMotion()
  const stageRef = useRef<HTMLElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const reducedMotion = motion === 'static'
  const { api: camera } = useCamera(stageRef, worldRef, { reducedMotion, settle: motion === 'full' })
  useFrameMonitor(motion === 'full')
  useSoundscape(ATLAS_SOUNDSCAPE)
  useFirstGestureUnlock()
  const realms = useProgressStore((s) => s.realms)
  const guide = useMorrowGuide(Object.values(realms).some((r) => r.visited))
  const ui = useAtlasInteractions({ camera, guide, reducedMotion, panZoomAvailable: layout.panZoomAvailable })

  const large = !layout.panZoomAvailable
  const column = layout.dockPosition === 'left'
  const compact = !column && isPhonePortrait(layout)
  const shownId = ui.travelling ? null : ui.shownId
  // In the side dock Morrow keeps one size, so pointing from kingdom to kingdom never makes the dock jump.
  const columnMorrow = layout.viewport.height < 360 ? 0 : large ? (layout.viewport.height < 900 ? 112 : layout.type.morrow) : 96
  const morrowSize = column ? columnMorrow : shownId ? (compact ? 0 : 72) : compact ? 72 : 96

  return (
    <Transition>
      <main data-atlas="" className="relative h-dvh w-full overflow-hidden bg-night-deep">
        <SeaBackdrop motion={motion} camera={camera} />
        <div className="relative grid h-dvh w-full" style={gridStyle(layout)}>
          <AtlasTitle visible={large} placement={column ? 'dock' : 'stage'} headingPx={layout.type.heading} />
          <section
            ref={stageRef}
            aria-label={ATLAS_STRINGS.stageLabel}
            aria-describedby="atlas-desc"
            data-atlas-stage=""
            // Where the camera is locked, the world may spill past the stage (fog and sea
            // details continue under the dock). Where it pans, the stage clips it.
            className={`relative ${large ? 'overflow-visible' : 'overflow-hidden'}`}
            style={{ gridArea: 'stage' }}
            onClick={ui.onStageClick}
          >
            <Suspense fallback={null}>
              <WorldView ref={worldRef} motion={motion} />
            </Suspense>
            <MarkerLayer
              shownId={shownId}
              showAllLabels={layout.showAllLabels}
              labelPx={layout.type.label}
              moving={motion !== 'static'}
              floatGlyphs={motion === 'full'}
              onHover={ui.onHover}
              onFocusChange={ui.onFocusChange}
              onActivate={ui.onActivate}
              onCastle={ui.castle}
              registerMarker={ui.registerMarker}
            />
          </section>
          <Dock position={layout.dockPosition} reserveCompass={large}>
            <MorrowGuide
              guide={guide}
              mode={column ? 'column' : 'row'}
              morrowSize={morrowSize}
              textPx={layout.type.text}
              onHelp={() => {
                ui.help(layout.panZoomAvailable)
              }}
              onEndWelcome={guide.endWelcome}
              panelOpen={shownId !== null}
              panel={
                shownId && (
                  <KingdomPanel
                    key={shownId}
                    id={shownId}
                    status={realms[shownId].visited ? 'visited' : 'unvisited'}
                    headingPx={layout.type.heading}
                    textPx={layout.type.text}
                    compact={compact}
                    morrowMood={guide.mood}
                    handlers={ui.panelHandlers}
                    onClose={ui.close}
                  />
                )
              }
            />
          </Dock>
        </div>
        <ScreenFrame large={large} />
        {layout.panZoomAvailable && (
          <MapTools
            pickerOpen={ui.pickerOpen}
            onZoomIn={camera.zoomIn}
            onZoomOut={camera.zoomOut}
            onReset={camera.reset}
            onTogglePicker={ui.togglePicker}
            onChoose={ui.choose}
          />
        )}
        <TravelFade active={ui.travelling} />
        <AtlasLiveRegion message={ui.live} />
        <p id="atlas-desc" className="sr-only">
          {ATLAS_STRINGS.mapDescription}
        </p>
      </main>
    </Transition>
  )
}
