import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SectionSurface = "canvas" | "white" | "subtle" | "dark";
export type SectionSpacing = "none" | "sm" | "md" | "lg";

export interface SectionProps {
  id?: string;
  children: ReactNode;
  surface?: SectionSurface;
  spacing?: SectionSpacing;
  borderTop?: boolean;
  borderBottom?: boolean;
  className?: string;
}

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  canvas: "bg-canvas text-charcoal",
  white: "bg-surface text-charcoal",
  subtle: "bg-surface-subtle text-charcoal",
  dark: "bg-surface-dark text-ink-on-dark",
};

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  none: "",
  sm: "py-8 md:py-12",
  md: "py-12 md:py-16 lg:py-20",
  lg: "py-12 md:py-16 lg:py-24",
};

/**
 * Full-bleed editorial section wrapper aligned to the 8px spacing scale.
 */
export function Section({
  id,
  children,
  surface = "canvas",
  spacing = "lg",
  borderTop = false,
  borderBottom = false,
  className,
}: SectionProps) {
  const borderColor =
    surface === "dark" ? "border-border-dark" : "border-border-hairline";

  return (
    <section
      id={id}
      className={cn(
        "w-full",
        SURFACE_CLASSES[surface],
        SPACING_CLASSES[spacing],
        borderTop && `border-t ${borderColor}`,
        borderBottom && `border-b ${borderColor}`,
        className
      )}
    >
      {children}
    </section>
  );
}
