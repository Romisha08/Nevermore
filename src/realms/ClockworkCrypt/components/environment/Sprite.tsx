import type { CSSProperties } from "react";

import { artBox } from "@ui/ParallaxStage";

import { SPRITE_ART } from "./art";

export interface SpriteProps {
  /** Manifest sprite path, for example "sprites/gear.svg". */
  sprite: string;
  /** Centre and size on the artboard. */
  x: number;
  y: number;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  /** Data attribute value, for tests and art reviews. */
  name?: string;
}

/** One vector sprite placed by its centre on the 1600×900 artboard. Decorative. */
export function Sprite({ sprite, x, y, width, height, className = "", style, name }: SpriteProps) {
  return (
    <img
      src={SPRITE_ART[sprite]}
      alt=""
      draggable={false}
      data-sprite={name ?? sprite}
      className={`absolute max-w-none select-none ${className}`}
      style={{ ...artBox(x - width / 2, y - height / 2, width, height), ...style }}
    />
  );
}
