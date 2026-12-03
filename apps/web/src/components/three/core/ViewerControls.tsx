"use client";

import { RotateCcw, Ruler } from "lucide-react";
import { cn } from "@/lib/cn";
import { type CameraPreset } from "./viewer-types";

const PRESET_BUTTONS: ReadonlyArray<{ id: CameraPreset; label: string }> = [
  { id: "front", label: "Front" },
  { id: "side", label: "Side" },
  { id: "isometric", label: "Isometric" },
];

export interface ViewerControlsProps {
  activePreset: CameraPreset | "custom";
  onSelectPreset: (preset: CameraPreset) => void;
  onReset: () => void;
  supportsAnnotations: boolean;
  annotationsVisible: boolean;
  onToggleAnnotations?: () => void;
}

/**
 * Shared Unipro industrial toolbar for camera presets, Reset, and optional
 * dimension annotations toggle. Enforces 44px mobile touch targets.
 */
export function ViewerControls({
  activePreset,
  onSelectPreset,
  onReset,
  supportsAnnotations,
  annotationsVisible,
  onToggleAnnotations,
}: ViewerControlsProps) {
  return (
    <div className="flex flex-col gap-2.5 border-t border-border-hairline bg-surface px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Camera view presets"
          className="flex flex-wrap items-center gap-1.5"
        >
          {PRESET_BUTTONS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPreset(preset.id)}
                className={cn(
                  "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border font-body text-[0.8125rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                  isSelected
                    ? "border-charcoal bg-charcoal text-ink-on-dark"
                    : "border-border-hairline bg-canvas/60 text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                )}
              >
                {isSelected && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{preset.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset camera view"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border border-border-strong bg-surface font-body text-[0.8125rem] font-semibold text-charcoal unipro-press transition-[background-color,border-color,color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            <RotateCcw
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>Reset</span>
          </button>
        </div>

        {supportsAnnotations && onToggleAnnotations && (
          <button
            type="button"
            aria-pressed={annotationsVisible}
            onClick={onToggleAnnotations}
            className={cn(
              "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border font-body text-[0.8125rem] font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
              annotationsVisible
                ? "border-charcoal bg-charcoal text-ink-on-dark"
                : "border-border-strong bg-surface text-charcoal hover:border-charcoal hover:bg-surface-subtle"
            )}
          >
            <Ruler
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                annotationsVisible ? "text-orange" : "text-charcoal"
              )}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>Dimensions {annotationsVisible ? "On" : "Off"}</span>
          </button>
        )}
      </div>

      <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
        Drag to rotate · Scroll or pinch to zoom · Right-drag or two-finger pan
      </p>
    </div>
  );
}
