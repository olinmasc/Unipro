import Image from "next/image";
import { cn } from "@/lib/cn";

export interface BrandLogoProps {
  surface?: "light" | "dark-badge";
  size?: "sm" | "md";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Renders the temporary supplied UF Monogram (/brand/unipro-logo.png, 248x139 px)
 * preserving original 1.78:1 proportions without redrawing or recolouring.
 */
export function BrandLogo({
  surface = "light",
  size = "md",
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const heightClass = size === "sm" ? "h-7" : "h-8 md:h-9";

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center shrink-0",
          surface === "dark-badge" &&
            "bg-canvas px-2.5 py-1.5 rounded-[2px] border border-border-dark"
        )}
      >
        <Image
          src="/brand/unipro-logo.png"
          alt="Unipro Fasteners Pvt. Ltd. monogram"
          width={248}
          height={139}
          priority
          className={cn("w-auto object-contain", heightClass)}
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading font-bold text-[0.875rem] tracking-[0.04em] uppercase",
              surface === "dark-badge" ? "text-ink-on-dark" : "text-charcoal"
            )}
          >
            Unipro Fasteners
          </span>
          <span
            className={cn(
              "font-body font-medium text-[0.6875rem] tracking-[0.06em] uppercase mt-0.5",
              surface === "dark-badge" ? "text-steel" : "text-ink-secondary"
            )}
          >
            Pvt. Ltd.
          </span>
        </span>
      )}
    </span>
  );
}
