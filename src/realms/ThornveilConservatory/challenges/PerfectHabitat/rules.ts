import { ANIMALS } from "../../content/science";
import type { AnimalId, HabitatId } from "../../content/science";
import type { HabitatSet } from "./content";

// The Perfect Habitat rules (design §6.11). Pure, so they are tested without a browser.

/** The drop-slot id of a habitat dome. */
export const domeSlot = (h: HabitatId): string => `dome-${h}`;

/** Every habitat an animal can live in (an animal with several accepts any of them). */
export function habitatsFor(animal: AnimalId): readonly HabitatId[] {
  return ANIMALS[animal].habitats;
}

export const suits = (animal: AnimalId, habitat: HabitatId): boolean =>
  habitatsFor(animal).includes(habitat);

/** The domes of this set that suit `animal`. */
export function suitableDomes(set: HabitatSet, animal: AnimalId): HabitatId[] {
  return set.domes.filter((d) => suits(animal, d));
}

/** Hint step 3: one dome that suits nobody still waiting (or, failing that, not this animal) closes. */
export function domeToClose(
  set: HabitatSet,
  animal: AnimalId,
  waiting: readonly AnimalId[],
): HabitatId | null {
  const unsuitable = set.domes.filter((d) => !suits(animal, d));
  const unused = unsuitable.find((d) => !waiting.some((a) => suits(a, d)));
  if (unused) return unused;
  return unsuitable.length > 0 ? unsuitable[0] : null;
}

/** The round ends when every animal of the set has settled in a habitat that suits it. */
export function allHome(
  set: HabitatSet,
  placed: Readonly<Partial<Record<AnimalId, HabitatId>>>,
): boolean {
  return set.animals.every((a) => {
    const h = placed[a];
    return h !== undefined && suits(a, h);
  });
}

/** The animal that should come out next: the first one whose leaf still rustles. */
export function nextHidden(
  set: HabitatSet,
  revealed: readonly AnimalId[],
): AnimalId | null {
  return set.animals.find((a) => !revealed.includes(a)) ?? null;
}

/** How an animal shows it has settled in (design §6.11): fish swim, a bird builds a nest, and so on. */
export type Behaviour = "swim" | "nest" | "hop" | "slide" | "bob";
export function behaviourOf(animal: AnimalId): Behaviour {
  if (animal === "fish" || animal === "duck" || animal === "seal")
    return "swim";
  if (animal === "bird" || animal === "owl") return "nest";
  if (animal === "frog" || animal === "rabbit") return "hop";
  if (animal === "penguin") return "slide";
  return "bob";
}
