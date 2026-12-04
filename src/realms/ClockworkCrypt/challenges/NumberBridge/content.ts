import type { ContentPool } from "@core/realm/contentPicker";

// Number Bridge sequences (design §6.8, REQ-R13-03). Each bridge is a start, a step and a length;
// the numbers are computed, never typed in, and the tests check every rule: tier 1 counts by 1
// forward and backward within 1 to 10 with one gap; tier 2 skip-counts by 2, 5 or 10 with one
// gap; tier 3 has two or three gaps, starts that are not 1, backward skip counting and crossing
// tens. `extra` are the rack's other planks, never a number on the bridge.
// Not yet reviewed by an educator (REQ-R19-02).

export interface BridgeSequence {
  id: string;
  start: number;
  step: number;
  /** Plank frames on the bridge, 6 to 8. */
  length: number;
  /** Indexes of the blank frames. */
  gaps: readonly number[];
  extra: readonly number[];
}

export const BRIDGES: ContentPool<BridgeSequence> = {
  1: [
    { id: "b1-a", start: 1, step: 1, length: 6, gaps: [2], extra: [7, 9] },
    { id: "b1-b", start: 6, step: -1, length: 6, gaps: [3], extra: [7, 8] },
    { id: "b1-c", start: 2, step: 1, length: 7, gaps: [4], extra: [9, 1] },
    { id: "b1-d", start: 10, step: -1, length: 6, gaps: [2], extra: [4, 2] },
    { id: "b1-e", start: 3, step: 1, length: 6, gaps: [3], extra: [9, 2] },
    { id: "b1-f", start: 9, step: -1, length: 7, gaps: [4], extra: [1, 10] },
  ],
  2: [
    { id: "b2-a", start: 2, step: 2, length: 6, gaps: [2], extra: [5, 7] },
    { id: "b2-b", start: 5, step: 5, length: 6, gaps: [3], extra: [18, 22] },
    { id: "b2-c", start: 12, step: -2, length: 6, gaps: [2], extra: [7, 9] },
    { id: "b2-d", start: 10, step: 10, length: 6, gaps: [2], extra: [25, 35] },
    { id: "b2-e", start: 1, step: 2, length: 6, gaps: [3], extra: [6, 8] },
    { id: "b2-f", start: 30, step: -5, length: 6, gaps: [2], extra: [22, 18] },
  ],
  3: [
    { id: "b3-a", start: 7, step: 1, length: 7, gaps: [2, 4], extra: [15] },
    { id: "b3-b", start: 20, step: -2, length: 7, gaps: [2, 5], extra: [15, 13] },
    { id: "b3-c", start: 18, step: 1, length: 6, gaps: [2, 4], extra: [17, 25] },
    { id: "b3-d", start: 35, step: -5, length: 7, gaps: [1, 3, 5], extra: [26] },
    { id: "b3-e", start: 4, step: 2, length: 8, gaps: [2, 5, 6], extra: [11, 13] },
    { id: "b3-f", start: 28, step: -1, length: 6, gaps: [1, 3], extra: [29, 30] },
  ],
};
