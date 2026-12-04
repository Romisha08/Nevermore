import { memo } from "react";

import type { EnvironmentProps } from "@core/realm/types";
import { AmbientParticles } from "@ui/AmbientParticles";
import { StageLayer } from "@ui/StageLayer";
import { artBox } from "@ui/ParallaxStage";

import { CRYPT_LAYERS } from "../content/layers";
import type { CryptLayer } from "../content/layers";
import { CRYPT_INK as I } from "../content/palette";
import { ActivityMarkers } from "./environment/ActivityMarkers";
import { LAYER_ART } from "./environment/art";
import { FloatingNumerals, Fog, Steam } from "./environment/Atmosphere";
import { Bridge } from "./environment/Bridge";
import { ClockhouseLights } from "./environment/Clockhouse";
import { BirdCuriosity, KeyCuriosity, LedgeCuriosities } from "./environment/Curiosities";
import { Ledge } from "./environment/Ledge";
import { PAINTED_URLS, usePaintedLayers } from "./environment/paintedLayers";
import { VIGNETTE_BACKGROUND } from "./environment/vignette";
import { FarValley, MidValley } from "./environment/Valley";
import { CrossingBirds } from "./environment/Songbirds";
import { useReveal } from "./environment/useReveal";
import { cryptWorld, motionBudget } from "./environment/world";
import "../clockworkCrypt.css";

/**
 * A layer's art at its manifest box: the SVG placeholder, swapped for the painted WebP at the
 * same box once that file has decoded (task 4.2c). The swap is instant, so nothing moves.
 */
function LayerArt({ layer, ready }: { layer: CryptLayer; ready: ReadonlySet<string> }) {
  const painted = ready.has(layer.id) ? PAINTED_URLS[layer.webp] : undefined;
  return (
    <img
      src={painted ?? LAYER_ART[layer.svg]}
      alt=""
      draggable={false}
      data-layer-art={layer.id}
      data-layer-kind={painted ? "webp" : "svg"}
      className="absolute max-w-none select-none"
      style={artBox(layer.box.x, layer.box.y, layer.box.width, layer.box.height)}
    />
  );
}
const Art = memo(LayerArt);

/**
 * L7, the vignette and amber under-glow, as two CSS gradients at the layer's box instead of a
 * full-screen SVG image (task 4.2 budget fix, see vignette.ts). A gradient is painted, not
 * decoded as an image, which saves 7.9 MB of decoded image memory at 1920×1080.
 */
function Vignette({ layer }: { layer: CryptLayer }) {
  return (
    <div
      data-layer-art={layer.id}
      data-layer-kind="css"
      className="absolute"
      style={{ ...artBox(layer.box.x, layer.box.y, layer.box.width, layer.box.height), background: VIGNETTE_BACKGROUND }}
    />
  );
}
const layer = (id: string): CryptLayer => {
  const l = CRYPT_LAYERS.find((x) => x.id === id);
  if (!l) throw new Error(`no layer ${id}`);
  return l;
};

/**
 * The Clockwork Crypt valley (design §5.3, amendment A8): a wide mechanical
 * valley at night seen from a ledge, the Grand Clockhouse on the right two
 * thirds of the horizon. Eight depth layers (L0–L7) with the moving and
 * lighting parts as separate elements above them. The world comes only from
 * progress (REQ-R05-05). Decorative throughout: the shell's buttons are the
 * only controls.
 */
export function CryptEnvironment({ completed, level, revealing, poke, detail, still }: EnvironmentProps) {
  const world = cryptWorld(completed, level);
  const motion = motionBudget(detail, still);
  const painted = usePaintedLayers(detail);
  const reveal = useReveal(still);
  const fade = revealing ? `opacity ${still ? "0.3s" : "1.4s"} ease-out` : "none";
  return (
    <div
      data-crypt-env=""
      data-level={level}
      data-completed={[...completed].sort().join(" ")}
      data-revealing={revealing ?? ""}
      data-crypt-reveal={reveal.on ? "on" : "off"}
      data-still={String(still)}
      className="absolute inset-0"
    >
      <StageLayer depth={0.02} name="l0-sky">
        <Art ready={painted} layer={layer("l0-sky")} />
      </StageLayer>
      <StageLayer depth={0.06} name="l1-clockhouse">
        <Art ready={painted} layer={layer("l1-clockhouse")} />
        <ClockhouseLights world={world} flicker={motion.windowFlicker} animate={motion.full} fade={fade} />
        <BirdCuriosity poke={poke} still={still} />
      </StageLayer>
      <StageLayer depth={0.12} name="l2-far-valley">
        <Art ready={painted} layer={layer("l2-far-valley")} />
        <FarValley world={world} animate={motion.any} fade={fade} />
        <KeyCuriosity poke={poke} still={still} />
      </StageLayer>
      {motion.full ? <Fog band="valley" /> : null}
      <FloatingNumerals count={motion.numerals} still={still} reveal={reveal.on} />
      <StageLayer depth={0.2} name="l3-mid-valley">
        <Art ready={painted} layer={layer("l3-mid-valley")} />
        <MidValley world={world} animate={motion.any} fade={fade} />
      </StageLayer>
      <AmbientParticles count={motion.dust} context="hub" kind="mote" color={I.amberLight} detail={detail} still={still} seed={41} area={{ x: 120, y: 260, width: 1360, height: 460 }} />
      <StageLayer depth={0.3} name="l4-ledge">
        <Art ready={painted} layer={layer("l4-ledge")} />
        <Ledge world={world} animate={motion.any} animateDetail={motion.full} fade={fade} />
        <LedgeCuriosities poke={poke} still={still} />
      </StageLayer>
      <StageLayer depth={0.5} name="l5-bridge">
        <Art ready={painted} layer={layer("l5-bridge")} />
        <Bridge world={world} animate={motion.any} flicker={motion.full} fade={fade} />
      </StageLayer>
      {/* At the play plane's depth, so each marker stays with its hotspot button; above L5 so the bridge marker shows. */}
      <StageLayer depth={0.3} name="activity-markers">
        <ActivityMarkers world={world} animate={motion.full} />
      </StageLayer>
      {motion.full ? <Fog band="low" /> : null}
      <StageLayer depth={0.8} name="l6-rails">
        <Art ready={painted} layer={layer("l6-rails")} />
        <Steam count={level === 0 ? Math.min(2, motion.steam) : motion.steam} />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette">
        <Vignette layer={layer("l7-vignette")} />
      </StageLayer>
      {/* The one-time songbird crossing of the first-entry reveal (REQ-R13-20). */}
      {reveal.birds ? <CrossingBirds lite={detail === "lite"} /> : null}
    </div>
  );
}
