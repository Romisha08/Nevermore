# Nevermore — Realm Authoring Guide

This document explains how to create a new realm in Nevermore. Following it exactly ensures the new realm integrates correctly with the Atlas, routing, progress tracking, and audio systems without touching any other realm's code.

---

## Required File Structure

Every realm lives in its own self-contained directory under `src/realms/`. The directory name must be PascalCase matching the realm's display name:

```
src/realms/<RealmName>/
  components/       — realm-specific UI components
  challenges/       — individual activity components
  characters/       — realm-specific character components
  realm.config.ts   — realm metadata (required)
  index.ts          — barrel export
```

No files outside this directory are modified when adding a new realm, except for four registration steps (see below).

---

## The `RealmConfig` Interface

Every realm must export a single object conforming to `RealmConfig` from `realm.config.ts`.

```typescript
import type { RealmConfig } from '@core/types/realm'

export const myRealmConfig: RealmConfig = {
  id: 'my-realm',                        // kebab-case, matches URL segment
  name: 'The My Realm',                  // full display name
  tagline: 'A short child-facing hook',  // ≤10 words
  educationalTheme: 'What children learn here',
  colorPalette: {
    primary: '#...',   // dominant color (use tokens from @core/tokens)
    accent:  '#...',   // highlight color
    surface: '#...',   // card/panel background
    text:    '#...',   // primary text color
  },
  audio: {
    musicTrack: '/audio/music/my-realm.mp3',
    ambienceLayers: [                   // 0–3 layers
      '/audio/ambience/my-realm/layer-one.mp3',
    ],
    realmSelectSfx: '/audio/sfx/ui/realm-select.mp3',
    realmEnterSfx: '/audio/sfx/ui/realm-enter.mp3',
  },
  placeholderIcon: 'src/assets/realms/my-realm.svg',
}
```

### Field rules
- `id`: must be kebab-case and must exactly match the URL segment used in the router
- `colorPalette`: use hex values from `@core/tokens/tokens.ts`; do not use arbitrary hex values
- `audio.ambienceLayers`: between 0 and 3 entries; each is a path to a looping `.mp3`
- `placeholderIcon`: always a path to `src/assets/realms/<realm-id>.svg`

---

## Registration Steps

After creating the realm directory and `realm.config.ts`, register the realm in exactly these four places:

### 1. Realm Registry — `src/core/routing/realmRegistry.ts`

Add an import and an entry:

```typescript
import { myRealmConfig } from '@realms/MyRealm/realm.config'

export const realmRegistry: Record<RealmId, RealmConfig> = {
  // ... existing entries ...
  'my-realm': myRealmConfig,
}
```

### 2. Routes — `src/core/routing/routes.tsx`

The `/realm/:realmId` route already handles all realms dynamically. No change needed unless the realm has a unique top-level URL.

### 3. `RealmId` type — `src/core/types/realm.ts`

Add the new ID to the union and the `REALM_IDS` array:

```typescript
export type RealmId =
  | 'whispering-wilds'
  // ... existing ...
  | 'my-realm'          // ← add here

export const REALM_IDS: RealmId[] = [
  // ... existing ...
  'my-realm',           // ← add here
]
```

### 4. Atlas placement — `src/scenes/Atlas/atlasLayout.ts`

*Added in Spec 03.* Place the realm on the Enchanted Atlas. Add one entry with the realm's world position, hit circle, art boxes, road and reading-order index, and add its art under `src/assets/scenes/atlas/kingdoms/<realm-id>/` (`land`, `glow`, `mist` and `lights`). Placement lives in the Atlas, never in the realm's own directory, so the cross-realm rule is kept. The Atlas reads names, taglines and colours only through `realmRegistry`. A layout test fails if a hit circle overlaps another, leaves the world, or is smaller than 44 CSS px at the smallest supported stage.

---

## Realm ID Naming Convention

Realm IDs must be:
- **kebab-case** (all lowercase, hyphens as separators)
- Matching exactly between: the directory name (PascalCase), the `RealmConfig.id` field, the `RealmId` union, and the URL path segment
- Example: `'whispering-wilds'` → directory `WhisperingWilds/` → URL `/realm/whispering-wilds`

---

## SVG Placeholder Naming

The placeholder icon for a realm must be:
- Stored at `src/assets/realms/<realm-id>.svg`
- Using `role="img"` and an accurate `aria-label`
- Using only the realm's own color palette
- Self-contained (no external file references)

---

## Cross-Realm Import Prohibition

**A file inside `src/realms/<RealmA>/` must never import from `src/realms/<RealmB>/`.**

If two realms share logic:
- Shared types → `src/core/types/`
- Shared utilities → `src/core/`
- Shared UI components → `src/ui/`

ESLint will produce an error if this rule is violated.

---

## Color Palette Rule

Realm color palettes must use hex values that come from `src/core/tokens/tokens.ts`. Do not introduce arbitrary hex values in realm configs. If a realm needs a color that does not exist in the token file, add the token there first.

---

## Audio Asset Locations

Place realm audio assets in the matching subdirectories under `public/audio/`:

```
public/audio/music/<realm-id>.mp3
public/audio/ambience/<realm-id>/<layer-name>.mp3
```

Missing files are handled silently by the audio manager. Silence is correct behavior when assets are not yet available.
