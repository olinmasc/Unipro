import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HexBoltConfiguratorSection } from "@/components/sections/HexBoltConfiguratorSection";
import { ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Stage 4.2 Preview — Hex Bolt 3D Configurator",
  description:
    "Stage 4.2 preview connecting UFPL Catalogue Table 1 dimensions to the interactive 3D hex bolt viewer.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HexBoltPreviewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border-hairline bg-surface py-3">
          <Container className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-[0.75rem] font-medium text-ink-secondary">
              Stage 4.2 Isolated Component Preview · Catalogue Table 1 &amp; 3D
              Hex Bolt Configurator
            </span>
            <ButtonLink href="/" variant="outline" size="sm">
              Return to Homepage
            </ButtonLink>
          </Container>
        </div>

        <HexBoltConfiguratorSection id="preview-configurator" />
      </main>
    </div>
  );
}
