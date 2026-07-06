/**
 * @file Sprite.tsx
 * @description Generic, memoized one-object sprite renderer used throughout the
 * furniture layer (see Furniture.tsx). All furniture is static decoration (it
 * never depends on `model`), so every piece is its own zero/near-zero-prop
 * memo component — a re-render of OfficeRoom (a fresh `model` object on every
 * poll tick) bails out of re-painting the furniture layer entirely.
 */

import { memo, type CSSProperties } from "react";
import { objectStyle, type ObjectName, SCALE } from "./sprites";

interface SpriteProps {
  name: ObjectName;
  scale?: number;
  /** Mirror horizontally — lets one chair/plant crop face either way. */
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const Sprite = memo(function Sprite({
  name,
  scale = SCALE,
  flip = false,
  className = "",
  style,
}: SpriteProps) {
  return (
    <div
      aria-hidden="true"
      className={`of-pixelated ${className}`}
      style={{
        ...objectStyle(name, scale),
        ...(flip ? { transform: "scaleX(-1)" } : undefined),
        ...style,
      }}
    />
  );
});
