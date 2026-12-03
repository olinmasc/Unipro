import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HomepageIndustriesSection } from "@/components/sections/HomepageIndustriesSection";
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
  title: "Industries & Engineering Sectors Served",
  description:
    "Unipro Fasteners supplies precision stainless steel and high tensile fasteners across 15 engineering sectors including Oil & Gas, Automobile, Aerospace, Solar, Wind, Railways, and Medical Equipment.",
};

export default function IndustriesPage() {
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
                <span className="font-semibold text-charcoal">Industries</span>
              </nav>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-[64ch]">
                  <Eyebrow>APPLICATIONS · 15 VERIFIED SECTORS</Eyebrow>
                  <Heading as="h1" variant="h1">
                    Industries Served
                  </Heading>
                  <Text variant="lead" tone="secondary">
                    Cold-forged bolts, socket screws, nuts, washers, studs, and
                    custom drawing fasteners engineered for energy, mobility,
                    process infrastructure, and precision equipment.
                  </Text>
                </div>

                <div className="flex flex-wrap gap-3">
                  <ButtonLink
                    href="/products"
                    variant="secondary"
                    size="md"
                    showArrow
                  >
                    Browse 8 Fastener Families
                  </ButtonLink>
                  <ButtonLink
                    href="/contact"
                    variant="primary"
                    size="md"
                    showArrow
                    magnetic
                  >
                    Discuss Sector RFQ
                  </ButtonLink>
                </div>
              </div>
            </Container>
          </Section>

          <HomepageIndustriesSection />
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
