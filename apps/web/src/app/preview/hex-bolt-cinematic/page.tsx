import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HexBoltCinematicSection } from "@/components/sections/HexBoltCinematicSection";
import { ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Cinematic 3D Prototype — Hex Bolt Exploded View",
  description:
    "Interactive dark-studio cinematic exploded-view and macro inspection prototype for Unipro Fasteners Hex Bolts driven by UFPL Catalogue Table 1.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HexBoltCinematicPreviewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border-hairline bg-surface py-3">
          <Container className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-[0.75rem] font-medium text-ink-secondary">
              Cinematic 3D Animation Prototype · Hex Bolt Exploded View &amp;
              Macro Inspection
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <ButtonLink href="/preview/hex-bolt-3d" variant="outline" size="sm">
                Light Studio Configurator
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="sm">
                Return to Homepage
              </ButtonLink>
            </div>
          </Container>
        </div>

        <HexBoltCinematicSection id="preview-hex-cinematic" />
      </main>
    </div>
  );
}
