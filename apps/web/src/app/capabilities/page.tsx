import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HomepageCapabilitiesSection } from "@/components/sections/HomepageCapabilitiesSection";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  RouteTransition,
  Section,
  Text,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Manufacturing Capabilities, Materials & Finishes",
  description:
    "Explore Unipro Fasteners cold forging, thread rolling, Carbide Die Management tool room, CNC finishing, base material grades, heat treatments, and 13 surface finishes.",
};

const THREAD_FORMS = [
  "Metric Standard",
  "Metric Fine",
  "BSW",
  "BSF",
  "BSP",
  "UNC",
  "UNF",
  "NPT",
  "BA",
  "Double Start",
  "Self-Tapping",
  "Custom Drawing Profiles",
] as const;

export default function CapabilitiesPage() {
  return (
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <Section surface="canvas" spacing="md" borderBottom>
            <Container className="space-y-6">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-body text-[0.75rem] font-medium text-ink-secondary"
              >
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-charcoal">Capabilities</span>
              </nav>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-[64ch]">
                  <Eyebrow>PLANT EQUIPMENT · TOOL ROOM · METALLURGY</Eyebrow>
                  <Heading as="h1" variant="h1">
                    Manufacturing Capabilities
                  </Heading>
                  <Text variant="lead" tone="secondary">
                    High-speed multi-stage cold forging, precision thread
                    rolling, in-house carbide die management, and partial forged
                    – CNC finished custom production.
                  </Text>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href="/downloads/unipro-fasteners-catalogue.pdf"
                    download="Unipro-Fasteners-Catalogue.pdf"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[2px] border border-border-strong bg-surface px-4 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press hover:border-charcoal"
                  >
                    Download Catalogue PDF
                  </a>
                  <ButtonLink
                    href="/contact"
                    variant="primary"
                    size="md"
                    showArrow
                    magnetic
                  >
                    Submit Drawing RFQ
                  </ButtonLink>
                </div>
              </div>
            </Container>
          </Section>

          <HomepageCapabilitiesSection />

          <Section surface="canvas" spacing="md" borderBottom>
            <Container className="space-y-6">
              <div className="space-y-2 max-w-[64ch]">
                <Eyebrow>VERIFIED THREAD SYSTEMS</Eyebrow>
                <Heading as="h2" variant="h3">
                  Twelve Supported Thread Forms
                </Heading>
                <Text variant="body-sm" tone="secondary">
                  Thread form availability per diameter and material grade is
                  confirmed against customer specification or engineering
                  drawing on quotation review.
                </Text>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {THREAD_FORMS.map((form, idx) => (
                  <div
                    key={form}
                    className="flex items-center justify-between rounded-[2px] border border-border-strong bg-surface px-4 py-3"
                  >
                    <span className="font-body text-[0.875rem] font-semibold text-charcoal">
                      {form}
                    </span>
                    <span className="font-mono text-[0.75rem] text-ink-muted tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
            </Container>
          </Section>
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
