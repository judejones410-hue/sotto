"use client";

import { DYNAMICS, setMode, type Mode } from "@/lib/mode";
import { useMode } from "./use-mode";

/**
 * The voice switch: two square cells marked like dynamics in a score.
 * ƒ (forte) = Aloud, pp (pianissimo) = Hushed. A filled thumb slides under the active one.
 */
export function ModeSwitch() {
  const mode = useMode();
  const voices: Mode[] = ["aloud", "hushed"];

  return (
    <div className="switch" role="group" aria-label="Voice">
      <span className="switch__thumb" aria-hidden />
      {voices.map((voice) => (
        <button
          key={voice}
          type="button"
          aria-pressed={mode === voice}
          onClick={() => setMode(voice)}
          title={DYNAMICS[voice].meaning}
        >
          <span className="dyn">{DYNAMICS[voice].mark}</span>
          {DYNAMICS[voice].label}
        </button>
      ))}
    </div>
  );
}
