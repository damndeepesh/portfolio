"use client";

import { useSyncExternalStore } from "react";
import {
  isSoundEnabled,
  playHapticSound,
  setSoundEnabled,
  subscribeSound,
  triggerHaptic,
} from "@/lib/haptics";

export function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => true);

  function handleToggle(event: React.MouseEvent<HTMLButtonElement>) {
    const next = !enabled;
    if (!next) {
      // Audible confirmation right before muting
      playHapticSound("soft", true);
    }
    setSoundEnabled(next);
    triggerHaptic(next ? "toggle" : "soft", event.currentTarget, event.clientX || undefined, event.clientY || undefined);
  }

  return (
    <button
      type="button"
      data-haptic="manual"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute click sounds" : "Enable click sounds"}
      title={enabled ? "Haptic click sound: On" : "Haptic click sound: Muted"}
      className="theme-switch relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] text-[color:var(--ink)] transition-colors duration-200"
    >
      <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
        <span
          className={`w-[2px] rounded-full transition-all duration-200 ${
            enabled ? "h-2 bg-[color:var(--accent)]" : "h-[3px] bg-[color:var(--muted)]/60"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-200 ${
            enabled ? "h-3.5 bg-[color:var(--ink)]" : "h-[3px] bg-[color:var(--muted)]/60"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-200 ${
            enabled ? "h-2.5 bg-[color:var(--accent)]" : "h-[3px] bg-[color:var(--muted)]/60"
          }`}
        />
      </span>
    </button>
  );
}
