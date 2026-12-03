import { cn } from "@/lib/cn";

export interface HairlineDividerProps {
  orientation?: "horizontal" | "vertical";
  tone?: "hairline" | "strong" | "dark" | "accent";
  className?: string;
}

const TONE_CLASSES: Record<
  NonNullable<HairlineDividerProps["tone"]>,
  string
> = {
  hairline: "bg-border-hairline",
  strong: "bg-border-strong",
  dark: "bg-border-dark",
  accent: "bg-orange",
};

/**
 * Structural 1px hairline rule (or 2px industrial accent rule).
 */
export function HairlineDivider({
  orientation = "horizontal",
  tone = "hairline",
  className,
}: HairlineDividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn(
          tone === "accent" ? "w-[2px]" : "w-px",
          "self-stretch shrink-0",
          TONE_CLASSES[tone],
          className
        )}
      />
    );
  }

  return (
    <hr
      className={cn(
        "border-0 w-full",
        tone === "accent" ? "h-[2px]" : "h-px",
        TONE_CLASSES[tone],
        className
      )}
    />
  );
}
