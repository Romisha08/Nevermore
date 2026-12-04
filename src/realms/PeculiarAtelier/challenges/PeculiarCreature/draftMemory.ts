import { EMPTY_DRAFT } from "./rules";
import type { CreatureDraft } from "./rules";

// The creature being designed, kept in memory for this visit only, so leaving part-way and
// coming back finds it as it was (the shell resumes at the next round). Never saved: only a
// woken creature goes to the shelf.

let draft: CreatureDraft = EMPTY_DRAFT;

export const draftMemory = {
  get: (): CreatureDraft => draft,
  set: (next: CreatureDraft): void => {
    draft = next;
  },
  resetForTests: (): void => {
    draft = EMPTY_DRAFT;
  },
};
