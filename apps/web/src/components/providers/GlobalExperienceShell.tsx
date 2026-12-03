"use client";

import { type ReactNode } from "react";
import { UniproAssist } from "@/components/assist/UniproAssist";
import { RfqCartDrawer } from "@/components/rfq/RfqCartDrawer";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

/**
 * Shared client boundary mounted cleanly at the root layout to keep
 * Lenis smooth scrolling, RFQ Cart drawer, and Unipro Assist state
 * persistent across ViewTransition route navigations.
 */
export function GlobalExperienceShell({ children }: { children: ReactNode }) {
  return (
    <SmoothScrollProvider>
      {children}
      <RfqCartDrawer />
      <UniproAssist />
    </SmoothScrollProvider>
  );
}
