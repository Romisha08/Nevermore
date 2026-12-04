import type { ContentPool } from "@core/realm/contentPicker";

import { t } from "./rules";
import type { Cell, PathPuzzle, Token } from "./rules";

// Lost Forest Paths puzzles (design §6.1): at least 6 per tier, at most 3
// gaps and 5 loose stones each. Unreviewed until an educator checks them.

const s = (token: Token): Cell => ({ kind: "stone", token });
const gap: Cell = { kind: "gap" };
const loose = (prefix: string, tokens: Token[]) =>
  tokens.map((token, i) => ({ id: `${prefix}-s${String(i)}`, token }));

function puzzle(
  id: string,
  kind: PathPuzzle["kind"],
  cells: Cell[],
  stones: Token[],
  oddBy?: PathPuzzle["oddBy"],
): PathPuzzle {
  return { id, kind, cells, stones: loose(id, stones), oddBy };
}

const hollow: Cell = { kind: "gap", clue: { hollow: true } };
const print = (mark: Token["mark"]): Cell => ({
  kind: "gap",
  clue: { footprint: mark },
});
const outline = (shape: Token["shape"]): Cell => ({
  kind: "gap",
  clue: { outline: shape },
});

export const PATH_PUZZLES: ContentPool<PathPuzzle> = {
  1: [
    puzzle(
      "t1-mushroom-leaf",
      "repeat",
      [s(t("mushroom")), s(t("leaf")), s(t("mushroom")), s(t("leaf")), gap],
      [t("mushroom"), t("leaf"), t("acorn")],
    ),
    puzzle(
      "t1-moon-star",
      "repeat",
      [s(t("moon")), s(t("star")), s(t("moon")), gap, s(t("moon"))],
      [t("star"), t("moon"), t("leaf")],
    ),
    puzzle(
      "t1-acorn-fern",
      "repeat",
      [s(t("acorn")), s(t("fern")), gap, s(t("fern")), s(t("acorn"))],
      [t("acorn"), t("fern"), t("star")],
    ),
    puzzle(
      "t1-star-mushroom",
      "repeat",
      [s(t("star")), s(t("mushroom")), s(t("star")), s(t("mushroom")), gap],
      [t("star"), t("mushroom"), t("moon")],
    ),
    puzzle(
      "t1-footprints",
      "footprint",
      [s(t("duck")), print("rabbit"), print("deer")],
      [t("rabbit"), t("deer"), t("duck")],
    ),
    puzzle(
      "t1-footprints-2",
      "footprint",
      [print("duck"), s(t("deer")), print("rabbit")],
      [t("duck"), t("rabbit"), t("deer")],
    ),
    puzzle(
      "t1-missing-leaf",
      "missing",
      [s(t("leaf", "round", "small")), gap, s(t("leaf", "round", "large"))],
      [t("leaf"), t("mushroom"), t("leaf", "round", "large")],
    ),
  ],
  2: [
    puzzle(
      "t2-leaf-leaf-mushroom",
      "repeat",
      [
        s(t("leaf")),
        s(t("leaf")),
        s(t("mushroom")),
        s(t("leaf")),
        s(t("leaf")),
        gap,
      ],
      [t("mushroom"), t("leaf"), t("acorn")],
    ),
    puzzle(
      "t2-moon-moon-star",
      "repeat",
      [
        s(t("moon")),
        s(t("moon")),
        s(t("star")),
        s(t("moon")),
        gap,
        s(t("star")),
      ],
      [t("moon"), t("star"), t("fern")],
    ),
    puzzle(
      "t2-fern-fern-acorn",
      "repeat",
      [
        s(t("fern")),
        gap,
        s(t("acorn")),
        s(t("fern")),
        s(t("fern")),
        s(t("acorn")),
      ],
      [t("fern"), t("acorn"), t("mushroom")],
    ),
    puzzle(
      "t2-odd-leaves",
      "oddOneOut",
      [s(t("leaf")), s(t("leaf")), s(t("leaf")), s(t("leaf")), hollow],
      [t("leaf"), t("acorn"), t("leaf")],
      "mark",
    ),
    puzzle(
      "t2-odd-stars",
      "oddOneOut",
      [s(t("star")), s(t("star")), s(t("star")), s(t("star")), hollow],
      [t("star"), t("moon"), t("star")],
      "mark",
    ),
    puzzle(
      "t2-outlines",
      "shapeClue",
      [outline("round"), outline("triangle"), outline("square")],
      [
        t("acorn", "round"),
        t("fern", "triangle"),
        t("moon", "square"),
        t("leaf", "drop"),
      ],
    ),
    puzzle(
      "t2-outlines-2",
      "shapeClue",
      [
        s(t("fern", "triangle")),
        outline("round"),
        s(t("moon", "square")),
        outline("triangle"),
      ],
      [t("acorn", "round"), t("star", "triangle"), t("leaf", "square")],
    ),
  ],
  3: [
    puzzle(
      "t3-abc",
      "repeat",
      [
        s(t("mushroom")),
        s(t("leaf")),
        s(t("acorn")),
        s(t("mushroom")),
        gap,
        gap,
      ],
      [t("leaf"), t("acorn"), t("mushroom"), t("moon")],
    ),
    puzzle(
      "t3-abc-2",
      "repeat",
      [s(t("moon")), gap, s(t("fern")), s(t("moon")), s(t("star")), gap],
      [t("star"), t("fern"), t("moon"), t("leaf")],
    ),
    puzzle(
      "t3-growing",
      "growing",
      [
        s(t("leaf", "round", "small")),
        s(t("leaf")),
        s(t("leaf", "round", "large")),
        s(t("leaf", "round", "small")),
        s(t("leaf")),
        gap,
      ],
      [t("leaf", "round", "large"), t("leaf", "round", "small"), t("leaf")],
    ),
    puzzle(
      "t3-growing-2",
      "growing",
      [
        s(t("acorn", "round", "small")),
        gap,
        s(t("acorn", "round", "large")),
        s(t("acorn", "round", "small")),
        s(t("acorn")),
        gap,
      ],
      [t("acorn"), t("acorn", "round", "large"), t("acorn", "round", "small")],
    ),
    puzzle(
      "t3-two-attr",
      "twoAttr",
      [
        s(t("leaf", "round")),
        s(t("moon", "square")),
        s(t("leaf", "round")),
        s(t("moon", "square")),
        gap,
      ],
      [
        t("leaf", "round"),
        t("moon", "round"),
        t("leaf", "square"),
        t("moon", "square"),
      ],
    ),
    puzzle(
      "t3-two-attr-2",
      "twoAttr",
      [
        s(t("star", "triangle")),
        s(t("fern", "round")),
        s(t("star", "triangle")),
        gap,
        s(t("star", "triangle")),
      ],
      [t("fern", "round"), t("fern", "triangle"), t("star", "round")],
    ),
    puzzle(
      "t3-odd-category",
      "oddOneOut",
      [s(t("mushroom")), s(t("leaf")), s(t("fern")), s(t("acorn")), hollow],
      [t("leaf"), t("moon"), t("mushroom")],
      "category",
    ),
  ],
};
