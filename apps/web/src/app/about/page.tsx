import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  RouteTransition,
  ScrollReveal,
  Section,
  Text,
} from "@/components/ui";
import { UNIPRO_COMPANY_FACTS } from "@/lib/unipro-knowledge";

export const metadata: Metadata = {
  title: "About Unipro Fasteners",
  description:
    "Established in 2000 (formerly AVS Fasteners), Unipro Fasteners Pvt. Ltd. manufactures precision stainless steel and high tensile cold-forged fasteners from Vasai East, Maharashtra.",
};

const HERITAGE_PILLARS = [
  {
    index: "01",
    title: "Established 2000 · Formerly AVS Fasteners",
    detail:
      "Over two decades of continuous cold-forging, thread rolling, and custom fastener manufacturing operating from Vasai East, Maharashtra.",
  },
  {
    index: "02",
    title: "In-House Carbide Die Management",
    detail:
      "A dedicated in-house tool room manages carbide forging dies and tooling geometry to maintain dimensional consistency across repeat production batches.",
  },
  {
    index: "03",
    title: "M3 × 8 to M16 × 150 Plant Envelope",
    detail:
      "Multi-stage cold forging and high-speed thread rolling covering stainless steel (SS 304, SS 316, SS 302 CHQ, SS 409, SS 410), high tensile (8.8, 10.9, 12.9), mild steel, and specialty alloys.",
  },
  {
    index: "04",
    title: "Equipped Finishing & QC Departments",
    detail:
      "Integrated quality control and finishing operations supporting custom customer drawings and partial forged – CNC finished industrial parts.",
  },
] as const;

export default function AboutPage() {
  return (
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <Section surface="canvas" spacing="lg" borderBottom>
            <Container className="space-y-10">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-body text-[0.75rem] font-medium text-ink-secondary"
              >
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-charcoal">About</span>
              </nav>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
                <div className="lg:col-span-8 space-y-4">
                  <Eyebrow>COMPANY HERITAGE · EST. 2000</Eyebrow>
                  <Heading as="h1" variant="h1">
                    Precision cold forging from Vasai East since 2000.
                  </Heading>
                  <Text variant="lead" tone="secondary" className="max-w-[60ch]">
                    {UNIPRO_COMPANY_FACTS.legalName} (formerly{" "}
                    {UNIPRO_COMPANY_FACTS.formerly}) specializes in stainless
                    steel, high tensile, and specialty alloy fasteners built to
                    catalogue specifications and custom engineering drawings.
                  </Text>
                </div>

                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                  <ButtonLink
                    href="/products"
                    variant="secondary"
                    size="md"
                    showArrow
                  >
                    Explore 3D Catalogue
                  </ButtonLink>
                  <ButtonLink
                    href="/contact"
                    variant="primary"
                    size="md"
                    showArrow
                    magnetic
                  >
                    Contact Plant
                  </ButtonLink>
                </div>
              </div>

              <HairlineDivider />

              {/* Key Verified Plant Snapshot */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-charcoal bg-surface divide-y sm:divide-y-0 lg:divide-x divide-border-hairline rounded-[2px]">
                <div className="p-6 space-y-1">
                  <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Founded
                  </dt>
                  <dd className="font-heading text-[1.5rem] font-bold text-charcoal tabular-nums">
                    2000
                  </dd>
                  <dd className="font-body text-[0.8125rem] text-ink-secondary">
                    Formerly AVS Fasteners
                  </dd>
                </div>
                <div className="p-6 space-y-1">
                  <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Plant Envelope
                  </dt>
                  <dd className="font-heading text-[1.5rem] font-bold text-charcoal tabular-nums">
                    M3 × 8 – M16 × 150
                  </dd>
                  <dd className="font-body text-[0.8125rem] text-ink-secondary">
                    Lengths confirmed per diameter
                  </dd>
                </div>
                <div className="p-6 space-y-1">
                  <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Core Families
                  </dt>
                  <dd className="font-heading text-[1.5rem] font-bold text-charcoal tabular-nums">
                    8 Families
                  </dd>
                  <dd className="font-body text-[0.8125rem] text-ink-secondary">
                    Plus custom drawing CNC runs
                  </dd>
                </div>
                <div className="p-6 space-y-1">
                  <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Facility Location
                  </dt>
                  <dd className="font-heading text-[1.5rem] font-bold text-charcoal">
                    Vasai East, IN
                  </dd>
                  <dd className="font-body text-[0.8125rem] text-ink-secondary">
                    Ambaji Industrial Estate, 401208
                  </dd>
                </div>
              </dl>

              {/* 4 Engineering Pillars */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {HERITAGE_PILLARS.map((pillar) => (
                  <ScrollReveal
                    key={pillar.index}
                    className="rounded-[2px] border border-border-strong bg-surface p-6 space-y-3"
                  >
                    <span className="font-mono text-[0.75rem] font-semibold text-orange-text tabular-nums">
                      {pillar.index} / UNIPRO STANDARD
                    </span>
                    <Heading as="h2" variant="h4">
                      {pillar.title}
                    </Heading>
                    <Text variant="body-sm" tone="secondary">
                      {pillar.detail}
                    </Text>
                  </ScrollReveal>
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
