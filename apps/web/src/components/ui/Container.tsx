import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "main" | "section" | "header" | "footer";
}

/**
 * Responsive 1360px editorial container matching DESIGN_SYSTEM.md §5.
 * Gutters: 16px mobile, 32px tablet, 40px laptop, 64px desktop (1440px).
 */
export function Container({
  children,
  className,
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full max-w-[1360px] px-4 md:px-8 lg:px-10 xl:px-16",
        className
      )}
    >
      {children}
    </Component>
  );
}
