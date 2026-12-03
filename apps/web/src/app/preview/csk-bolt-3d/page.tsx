import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CskBoltConfiguratorSection } from "@/components/sections/CskBoltConfiguratorSection";
import { ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Stage 6.2 Preview — CSK Bolt 3D Configurator",
  description:
    "Stage 6.2 development preview connecting UFPL Catalogue Page 5 Table 1 dimensions to the reusable 3D product viewer for CSK Bolts.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CskBoltPreviewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border-hairline bg-surface py-3">
          <Container className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-[0.75rem] font-medium text-ink-secondary">
              Stage 6.2 Isolated Component Preview · Catalogue Page 5 Table 1
              &amp; Reusable 3D CSK Bolt Viewer
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <ButtonLink href="/preview/hex-bolt-3d" variant="outline" size="sm">
                Hex Bolt Preview
              </ButtonLink>
              <ButtonLink href="/preview/allen-bolt-3d" variant="outline" size="sm">
                Allen Bolt Preview
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="sm">
                Return to Homepage
              </ButtonLink>
            </div>
          </Container>
        </div>

        <CskBoltConfiguratorSection id="preview-csk-configurator" />
      </main>
    </div>
  );
}
