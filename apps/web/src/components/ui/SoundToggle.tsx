"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import { uniproSound } from "@/lib/sound";

export interface SoundToggleProps {
  variant?: "header" | "drawer";
  className?: string;
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    uniproSound.subscribe,
    uniproSound.getEnabledSnapshot,
    () => false
  );
}

/**
 * Accessible opt-in sound control for the site navigation and mobile drawer.
 * Displays an explicit On / Off state, supports keyboard toggle, and uses
 * aria-pressed.
 */
export function SoundToggle({
  variant = "header",
  className,
}: SoundToggleProps) {
  const enabled = useSoundEnabled();

  return (
    <button
      type="button"
      data-slot="sound-toggle"
      aria-pressed={enabled}
      aria-label={
        enabled
          ? "Sound cues on — deactivate audio feedback"
          : "Sound cues off — activate subtle industrial audio feedback"
      }
      title={enabled ? "Sound: On (Click to mute)" : "Sound: Off (Click to enable)"}
      onClick={() => {
        uniproSound.toggle();
      }}
      className={cn(
        "items-center justify-center gap-1.5 rounded-[2px] border font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
        variant === "header"
          ? "hidden sm:inline-flex h-11 px-2.5 lg:h-10 xl:px-3"
          : "inline-flex min-h-[44px] w-full justify-between px-3.5 py-2",
        enabled
          ? "border-charcoal bg-charcoal text-ink-on-dark hover:bg-charcoal/90"
          : "border-border-hairline bg-surface text-charcoal hover:border-charcoal hover:bg-surface-subtle",
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        {enabled ? (
          <Volume2
            className="h-3.5 w-3.5 text-orange-on-dark shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <VolumeX
            className="h-3.5 w-3.5 text-ink-secondary shrink-0"
            strokeWidth={1.6}
            aria-hidden="true"
          />
        )}
        <span className={variant === "header" ? "hidden xl:inline" : ""}>
          Sound
        </span>
      </span>

      <span
        className={cn(
          "inline-flex items-center gap-1 font-mono text-[0.6875rem] tabular-nums",
          enabled ? "text-orange-on-dark" : "text-ink-muted"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            enabled ? "bg-orange" : "bg-steel"
          )}
        />
        {enabled ? "ON" : "OFF"}
      </span>
    </button>
  );
}
