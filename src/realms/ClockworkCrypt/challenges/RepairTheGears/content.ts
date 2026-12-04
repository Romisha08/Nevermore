import type { ContentPool } from "@core/realm/contentPicker";

// Repair the Gears machines (design §6.7, REQ-R13-02). Authored as data so an educator can
// correct them without touching logic (REQ-R19-03). Every number here is checked by the tests:
// tier 1 up to 5 sockets with one gear that fills the gap, tier 2 up to 10 with one gear, tier 3
// up to 20 in all where the gap needs two gears in a row and no single gear fills it.
// Not yet reviewed by an educator (REQ-R19-02).

export interface GearMachine {
  id: string;
  /** Sockets already holding a small gear, before the gap. */
  before: number;
  /** Empty sockets in a row: the gap. */
  gap: number;
  /** Sockets already holding a small gear, after the gap. */
  after: number;
  /** Loose gears in the rack, by size (a "3" gear spans three sockets). */
  rack: readonly number[];
}

export const GEAR_MACHINES: ContentPool<GearMachine> = {
  1: [
    { id: "g1-a", before: 2, gap: 1, after: 1, rack: [1, 2, 3] },
    { id: "g1-b", before: 1, gap: 2, after: 1, rack: [3, 2, 1] },
    { id: "g1-c", before: 2, gap: 3, after: 0, rack: [2, 4, 3] },
    { id: "g1-d", before: 0, gap: 2, after: 2, rack: [4, 1, 2] },
    { id: "g1-e", before: 1, gap: 4, after: 0, rack: [3, 4, 2] },
    { id: "g1-f", before: 3, gap: 1, after: 1, rack: [2, 1, 3] },
  ],
  2: [
    { id: "g2-a", before: 3, gap: 5, after: 2, rack: [3, 5, 6] },
    { id: "g2-b", before: 2, gap: 4, after: 3, rack: [5, 2, 4] },
    { id: "g2-c", before: 4, gap: 6, after: 0, rack: [7, 6, 5] },
    { id: "g2-d", before: 1, gap: 7, after: 2, rack: [6, 8, 7] },
    { id: "g2-e", before: 5, gap: 3, after: 1, rack: [3, 2, 4] },
    { id: "g2-f", before: 2, gap: 8, after: 0, rack: [9, 7, 8] },
  ],
  3: [
    { id: "g3-a", before: 4, gap: 7, after: 3, rack: [4, 6, 3, 5] },
    { id: "g3-b", before: 5, gap: 9, after: 4, rack: [4, 6, 5, 2] },
    { id: "g3-c", before: 3, gap: 12, after: 5, rack: [5, 8, 6, 7] },
    { id: "g3-d", before: 6, gap: 10, after: 2, rack: [3, 8, 4, 7] },
    { id: "g3-e", before: 2, gap: 11, after: 6, rack: [6, 9, 3, 5] },
    { id: "g3-f", before: 7, gap: 8, after: 4, rack: [3, 6, 9, 5] },
  ],
};
