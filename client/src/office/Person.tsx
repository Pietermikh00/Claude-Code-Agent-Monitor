/**
 * @file Person.tsx
 * @description One pixel person, front-facing. `seed` deterministically picks
 * one of the 6 Kenney characters (so a session always shows the same person);
 * `status` drives the pose — "working" runs the walk-cycle keyframe (reads as
 * typing), every other status holds the idle frame.
 */

import { memo } from "react";
import type { EffectiveAgentStatus } from "../lib/types";
import { characterStyle, SCALE } from "./sprites";

interface PersonProps {
  seed: number;
  status: EffectiveAgentStatus;
  scale?: number;
}

export const Person = memo(function Person({ seed, status, scale = SCALE }: PersonProps) {
  const style = characterStyle(seed, scale);
  const working = status === "working";
  return (
    <div
      className={`of-pixelated of-person${working ? " of-person--working" : ""}`}
      style={style}
      aria-hidden="true"
    />
  );
});
