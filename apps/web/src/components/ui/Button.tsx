"use client";

import Link from "next/link";
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  useRef,
} from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useMagneticCta } from "@/lib/motion";
import { playHoverTick, playMechanicalClick } from "@/lib/sound";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "dark-primary"
  | "editorial-link"
  | "icon";

export type ButtonSize = "sm" | "md" | "lg";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 font-body font-semibold rounded-[2px] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-orange text-charcoal border border-orange hover:bg-orange-hover hover:border-orange-text",
  secondary:
    "bg-charcoal text-ink-on-dark border border-charcoal hover:bg-[#383A35] hover:border-[#383A35]",
  outline:
    "bg-transparent text-charcoal border border-border-strong hover:bg-surface-subtle hover:border-charcoal",
  "dark-primary":
    "bg-orange text-charcoal border border-orange hover:bg-[#F08A4E] hover:border-[#F08A4E]",
  "editorial-link":
    "group bg-transparent text-charcoal border-b border-orange rounded-none px-0 hover:text-orange-text hover:border-orange-text",
  icon:
    "bg-surface text-charcoal border border-border-hairline hover:bg-surface-subtle hover:border-charcoal",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[0.8125rem] leading-none",
  md: "h-11 px-6 text-[0.875rem] leading-none",
  lg: "h-[52px] px-8 text-[0.9375rem] leading-none",
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 w-9 p-0",
  md: "h-11 w-11 p-0",
  lg: "h-[52px] w-[52px] p-0",
};

const LINK_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "py-1 text-[0.8125rem] leading-tight",
  md: "py-1.5 text-[0.875rem] leading-tight",
  lg: "py-2 text-[0.9375rem] leading-tight",
};

function getButtonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  isMagnetic: boolean,
  className?: string
) {
  const sizeClass =
    variant === "icon"
      ? ICON_SIZE_CLASSES[size]
      : variant === "editorial-link"
        ? LINK_SIZE_CLASSES[size]
        : SIZE_CLASSES[size];

  const motionClass = isMagnetic
    ? "unipro-magnetic"
    : "unipro-press unipro-hover-lift";

  return cn(BASE_CLASSES, motionClass, VARIANT_CLASSES[variant], sizeClass, className);
}

function isPrimaryVariant(variant: ButtonVariant): boolean {
  return variant === "primary" || variant === "dark-primary";
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  showArrow?: boolean;
  /** Enables subtle damped magnetic cursor attraction (honored strictly on primary CTAs). */
  magnetic?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  showArrow = false,
  magnetic = false,
  type = "button",
  children,
  className,
  onClick,
  onPointerEnter,
  ...props
}: ButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const isMagneticActive = Boolean(magnetic && isPrimaryVariant(variant));
  useMagneticCta(btnRef, isMagneticActive);

  return (
    <button
      ref={btnRef}
      type={type}
      className={cn(
        showArrow && "group",
        getButtonClassName(variant, size, isMagneticActive, className)
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          playHoverTick();
        }
        onPointerEnter?.(event);
      }}
      onClick={(event) => {
        playMechanicalClick();
        onClick?.(event);
      }}
      {...props}
    >
      <span>{children}</span>
      {(showArrow || variant === "editorial-link") && (
        <ArrowRight
          className="h-4 w-4 shrink-0 unipro-arrow-shift"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )}
    </button>
  );
}

export interface ButtonLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  showArrow?: boolean;
  /** Enables subtle damped magnetic cursor attraction (honored strictly on primary CTAs). */
  magnetic?: boolean;
  /** App Router ViewTransition types (e.g. ["nav-forward"] or ["nav-back"]). */
  transitionTypes?: string[];
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  showArrow = false,
  magnetic = false,
  transitionTypes,
  children,
  className,
  onClick,
  onPointerEnter,
  ...props
}: ButtonLinkProps) {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const isMagneticActive = Boolean(magnetic && isPrimaryVariant(variant));
  useMagneticCta(linkRef, isMagneticActive);

  return (
    <Link
      ref={linkRef}
      href={href}
      transitionTypes={transitionTypes}
      className={cn(
        showArrow && "group",
        getButtonClassName(variant, size, isMagneticActive, className)
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          playHoverTick();
        }
        onPointerEnter?.(event);
      }}
      onClick={(event) => {
        playMechanicalClick();
        onClick?.(event);
      }}
      {...props}
    >
      <span>{children}</span>
      {(showArrow || variant === "editorial-link") && (
        <ArrowRight
          className="h-4 w-4 shrink-0 unipro-arrow-shift"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )}
    </Link>
  );
}
