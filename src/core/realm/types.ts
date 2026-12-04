import type { ComponentType, LazyExoticComponent } from "react";

import type { RealmConfig, RealmId } from "@core/types/realm";

// ═══════════════════════════════════════════════════════════════════════════
// Spec 04 shared realm contracts (design §3.2). Types only.
// ═══════════════════════════════════════════════════════════════════════════

import type { DetailLevel } from "./performance";

export type { DetailLevel };
export type ActivityPhase =
  | "intro"
  | "playing"
  | "feedback"
  | "roundComplete"
  | "complete";
export type Tier = 1 | 2 | 3;
export type HintStep = 0 | 1 | 2 | 3 | 4;
/** 0 dormant, 1 stirring, 2 awake, 3 radiant (design §4.4). */
export type RestorationLevel = 0 | 1 | 2 | 3;

/** A point on the realm's 1600×900 artboard, in world units. */
export interface StagePoint {
  x: number;
  y: number;
}

export interface ActivityDefinition {
  /** Kebab-case, unique within the realm (design §3.5). Also the challengesCompleted entry. */
  id: string;
  realmId: RealmId;
  /** Child-facing, 4 words or fewer. */
  title: string;
  /** Child-facing tray hint, 12 words or fewer. */
  hook: string;
  /** Child-facing instruction shown inside the activity, 12 words or fewer. */
  instruction: string;
  requiredRounds: 4 | 5;
  /** Activity hotspot on the artboard. `diameter` (world units) enlarges the hit area above the 124 minimum. */
  hotspot: StagePoint & { label: string; diameter?: number };
  /** Camera target for the close-up (zoom at most 1.35). */
  focus: StagePoint & { zoom: number };
  /** Which environment reveal this activity triggers when completed. */
  revealId: string;
  /** Child-facing caption naming what changed, for example "The path is glowing!" */
  revealCaption: string;
}

export interface RoundResult {
  tries: number;
  guided: boolean;
}

/** What useActivityRun gives each activity view. */
export interface ActivityRun {
  phase: ActivityPhase;
  /** 0-based index of the current round. */
  round: number;
  totalRounds: number;
  tier: Tier;
  /** What the activity should currently be showing (design §3.9). */
  hintStep: HintStep;
  /** Stable per round, for contentPicker. */
  seed: number;
  /** True once the child has made at least one attempt this round. */
  tried: boolean;
  /** The child's attempt fitted: ends the round. */
  fit: () => void;
  /** An attempt that did not fit: raises the hint step. */
  notYet: () => void;
  /** "Try a different one": a new seed at the same tier, at no cost. */
  skipRound: () => void;
  /** Hint step 4: the round completes with guided = true. */
  finishTogether: () => void;
}

export type CharacterPose = "idle" | "think" | "point" | "happy" | "celebrate";

/** How an activity talks to the realm character. */
export interface CharacterApi {
  say: (line: string) => void;
  react: (pose: CharacterPose, target?: StagePoint) => void;
  look: (target: StagePoint | null) => void;
}

export interface CharacterProps {
  pose: CharacterPose;
  look: StagePoint | null;
  still: boolean;
  detail: DetailLevel;
}

export interface ActivityViewProps {
  definition: ActivityDefinition;
  run: ActivityRun;
  character: CharacterApi;
  /** Polite live region (one per realm). */
  announce: (text: string) => void;
  /** Changes each time the child presses Show me how: replay the wordless demo. */
  demoRequest: number;
  still: boolean;
}

export interface EnvironmentProps {
  /** Activity ids the child has completed (from challengesCompleted). */
  completed: ReadonlySet<string>;
  level: RestorationLevel;
  /** The open activity, or null on the realm view. */
  focusId: string | null;
  /** The reveal currently playing, or null. */
  revealing: string | null;
  /** The last curiosity the child touched; `n` changes on every touch. */
  poke: { id: string; n: number } | null;
  detail: DetailLevel;
  still: boolean;
  paused: boolean;
}

export interface RealmTransitionProps {
  still: boolean;
  onDone: () => void;
}

/** What the optional realm toolbar control (Spec 04 REQ-R13-25) is told by the shell. */
export interface RealmToolbarExtraProps {
  /** True while entering, in an activity close-up, in the finale or leaving: the control hides. */
  blocked: boolean;
  still: boolean;
  detail: DetailLevel;
}

export interface FinaleProps {
  still: boolean;
  onDone: () => void;
}

export interface FinaleCaption {
  atMs: number;
  text: string;
}

/** A small optional curiosity in the scene (never required). */
export interface Discoverable extends StagePoint {
  id: string;
  /** Accessible name, for example "Sleepy owl". */
  label: string;
  /** Short caption shown and announced when touched. */
  reaction: string;
}

export interface LightBeam extends StagePoint {
  width: number;
  length: number;
  /** Degrees from vertical. */
  angle: number;
  color: string;
  opacity: number;
}

export interface PointGlow extends StagePoint {
  radius: number;
  color: string;
  opacity: number;
}

export interface LightingRigConfig {
  /** Colour of the flat ambient wash. */
  ambient: string;
  ambientOpacity: number;
  beams: readonly LightBeam[];
  glows: readonly PointGlow[];
  /** Rim-light colour, exposed to art as --rim. */
  rim: string;
}

/** Realm-scoped art colours (design §3.13), exposed as --art-<name>. */
export type RealmPalette = Readonly<Record<string, string>>;

export type ActivityView = LazyExoticComponent<
  ComponentType<ActivityViewProps>
>;

export interface RealmSceneSpec {
  config: RealmConfig;
  activities: readonly ActivityDefinition[];
  /** Name of the realm's guide character, used by the speech bubble. */
  characterName: string;
  /** Where the character stands on the artboard. */
  characterAt: StagePoint;
  /** First-visit greeting, 12 words or fewer. */
  greeting: string;
  Environment: ComponentType<EnvironmentProps>;
  Character: ComponentType<CharacterProps>;
  Transition: ComponentType<RealmTransitionProps>;
  Finale: ComponentType<FinaleProps>;
  finaleCaptions: readonly FinaleCaption[];
  views: Readonly<Record<string, ActivityView>>;
  lighting: LightingRigConfig;
  palette: RealmPalette;
  discoverables: readonly Discoverable[];
  /** Optional third ambience layer (a WAV path), used from level 2 (design §9.1). */
  restoredAmbience?: string;
  /** The realm’s success shape in feedback (default star). */
  successGlyph?: "flame" | "star" | "leaf";
  /**
   * The longest the entry transition may run, in ms (default 2500, REQ-R01-07). Only the
   * Clockwork Crypt's first-entry cinematic (about 7 s, REQ-R13-08) sets it higher.
   */
  entryMaxMs?: number;
  /** One optional realm control in the toolbar (the Crypt's "Watch the entrance again", REQ-R13-25). */
  ToolbarExtra?: ComponentType<RealmToolbarExtraProps>;
}
