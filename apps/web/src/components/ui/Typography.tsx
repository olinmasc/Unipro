import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type HeadingVariant =
  | "display-xl"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "metric";

export interface HeadingProps {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  variant?: HeadingVariant;
  children: ReactNode;
  className?: string;
}

const HEADING_CLASSES: Record<HeadingVariant, string> = {
  "display-xl":
    "font-heading font-bold text-[2.25rem] leading-[2.75rem] md:text-[3.5rem] md:leading-[4rem] tracking-[-0.025em]",
  h1: "font-heading font-bold text-[2rem] leading-[2.5rem] md:text-[2.75rem] md:leading-[3.25rem] tracking-[-0.02em]",
  h2: "font-heading font-semibold text-[1.5rem] leading-[2rem] md:text-[2rem] md:leading-[2.5rem] tracking-[-0.015em]",
  h3: "font-heading font-semibold text-[1.25rem] leading-[1.75rem] md:text-[1.5rem] md:leading-[2rem] tracking-[-0.01em]",
  h4: "font-heading font-semibold text-[1.125rem] leading-[1.5rem] tracking-[-0.005em]",
  metric:
    "font-heading font-bold text-[2.25rem] leading-[2.5rem] md:text-[3rem] md:leading-[3.25rem] tracking-[-0.02em] tabular-nums",
};

/**
 * Heading primitive decoupling semantic HTML level from visual scale.
 */
export function Heading({
  as: Component = "h2",
  variant = "h2",
  children,
  className,
}: HeadingProps) {
  return (
    <Component className={cn(HEADING_CLASSES[variant], className)}>
      {children}
    </Component>
  );
}

export type TextVariant = "lead" | "body" | "body-sm" | "caption";

export interface TextProps {
  as?: "p" | "span" | "div";
  variant?: TextVariant;
  tone?:
    | "primary"
    | "secondary"
    | "on-dark"
    | "secondary-on-dark"
    | "accent"
    | "accent-on-dark";
  measure?: boolean;
  children: ReactNode;
  className?: string;
}

const TEXT_CLASSES: Record<TextVariant, string> = {
  lead: "font-body font-normal text-[1.125rem] leading-[1.75rem] md:text-[1.25rem] md:leading-[2rem]",
  body: "font-body font-normal text-[1rem] leading-[1.5rem]",
  "body-sm": "font-body font-normal text-[0.875rem] leading-[1.25rem]",
  caption:
    "font-body font-medium text-[0.75rem] leading-[1rem] tracking-[0.02em]",
};

const TEXT_TONES: Record<NonNullable<TextProps["tone"]>, string> = {
  primary: "text-charcoal",
  secondary: "text-ink-secondary",
  "on-dark": "text-ink-on-dark",
  "secondary-on-dark": "text-[#C8C9C3]",
  accent: "text-orange-text",
  "accent-on-dark": "text-orange-on-dark",
};

export function Text({
  as: Component = "p",
  variant = "body",
  tone = "primary",
  measure = false,
  children,
  className,
}: TextProps) {
  return (
    <Component
      className={cn(
        TEXT_CLASSES[variant],
        TEXT_TONES[tone],
        measure && "max-w-[64ch]",
        className
      )}
    >
      {children}
    </Component>
  );
}

export interface EyebrowProps {
  children: ReactNode;
  tone?: "default" | "on-dark" | "accent" | "accent-on-dark";
  className?: string;
}

/**
 * Editorial section overline (e.g. "01 / CORE PRODUCT RANGE").
 */
export function Eyebrow({
  children,
  tone = "default",
  className,
}: EyebrowProps) {
  const toneClass =
    tone === "on-dark"
      ? "text-steel"
      : tone === "accent"
        ? "text-orange-text"
        : tone === "accent-on-dark"
          ? "text-orange-on-dark"
          : "text-ink-secondary";

  return (
    <p
      className={cn(
        "font-body font-semibold uppercase text-[0.75rem] leading-[1rem] tracking-[0.08em]",
        toneClass,
        className
      )}
    >
      {children}
    </p>
  );
}
