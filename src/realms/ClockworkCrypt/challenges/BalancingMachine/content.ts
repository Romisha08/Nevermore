import type { ContentPool } from "@core/realm/contentPicker";

// Balancing Machine setups (design §6.9, REQ-R13-04). Tier 1: identical cogs (each counts 1), up
// to 5 per side. Tier 2: one weight on the left against weights 1, 2, 3 and 5 in the tray. Tier 3:
// both pans start loaded, totals up to 20, and the child adds or takes back. The tests check that
// every setup can be levelled with what is on the right pan and in the tray.
// Not yet reviewed by an educator (REQ-R19-02).

export interface BalanceSetup {
  id: string;
  kind: "cogs" | "weights";
  /** Fixed on the left pan. */
  left: readonly number[];
  /** On the right pan at the start; the child may take these back. */
  right: readonly number[];
  tray: readonly number[];
}

const cogs = (n: number) => Array.from({ length: n }, () => 1);

export const BALANCES: ContentPool<BalanceSetup> = {
  1: [
    { id: "c1-a", kind: "cogs", left: cogs(3), right: [], tray: cogs(5) },
    { id: "c1-b", kind: "cogs", left: cogs(2), right: [], tray: cogs(4) },
    { id: "c1-c", kind: "cogs", left: cogs(4), right: [], tray: cogs(5) },
    { id: "c1-d", kind: "cogs", left: cogs(5), right: [], tray: cogs(5) },
    { id: "c1-e", kind: "cogs", left: cogs(1), right: [], tray: cogs(3) },
    { id: "c1-f", kind: "cogs", left: cogs(4), right: cogs(1), tray: cogs(4) },
  ],
  2: [
    { id: "w2-a", kind: "weights", left: [5], right: [], tray: [1, 2, 3, 5] },
    { id: "w2-b", kind: "weights", left: [4], right: [], tray: [1, 2, 3, 5] },
    { id: "w2-c", kind: "weights", left: [6], right: [], tray: [1, 2, 3, 5] },
    { id: "w2-d", kind: "weights", left: [3], right: [], tray: [1, 2, 2, 5] },
    { id: "w2-e", kind: "weights", left: [7], right: [], tray: [1, 2, 3, 5] },
    { id: "w2-f", kind: "weights", left: [8], right: [], tray: [1, 2, 3, 5] },
  ],
  3: [
    { id: "x3-a", kind: "weights", left: [4, 3], right: [5], tray: [1, 2, 3] },
    { id: "x3-b", kind: "weights", left: [5, 5], right: [3, 2, 2], tray: [1, 2, 3] },
    { id: "x3-c", kind: "weights", left: [6, 2], right: [5, 5], tray: [1, 2, 3] },
    { id: "x3-d", kind: "weights", left: [9, 3], right: [5, 2], tray: [3, 2, 5] },
    { id: "x3-e", kind: "weights", left: [10, 5], right: [6, 3], tray: [2, 4, 6] },
    { id: "x3-f", kind: "weights", left: [8, 7, 5], right: [9, 4], tray: [3, 4, 5, 1] },
  ],
};
