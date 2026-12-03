"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { UniproAssist } from "@/components/assist/UniproAssist";
import { RfqCartDrawer } from "@/components/rfq/RfqCartDrawer";
import { playPageSweep, setAmbientHum } from "@/lib/sound";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

/**
 * Shared client boundary mounted cleanly at the root layout to keep
 * Lenis smooth scrolling, sound transition cues, and Unipro Assist state
 * persistent across ViewTransition route navigations.
 */
export function GlobalExperienceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevPathnameRef.current === null) {
      prevPathnameRef.current = pathname;
      return;
    }
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setAmbientHum(false);
      playPageSweep();
    }
  }, [pathname]);

  return (
    <SmoothScrollProvider>
      {children}
      <RfqCartDrawer />
      <UniproAssist />
    </SmoothScrollProvider>
  );
}
