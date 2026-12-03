import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HomepageEnquirySection } from "@/components/sections/HomepageEnquirySection";
import {
  Container,
  Eyebrow,
  Heading,
  RouteTransition,
  Section,
  Text,
} from "@/components/ui";
import { UNIPRO_COMPANY_FACTS } from "@/lib/unipro-knowledge";

export const metadata: Metadata = {
  title: "Contact & Request a Quotation",
  description:
    "Contact Unipro Fasteners Pvt. Ltd. in Vasai East, Maharashtra for standard fastener quotations, custom engineering drawing reviews, WhatsApp support, and catalogue PDF download.",
};

const MAPS_QUERY_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "Unipro Fasteners Pvt Ltd, Ambaji Industrial Estate, Patel Wadi, Vasai East, Maharashtra 401208"
)}`;

export default function ContactPage() {
  return (
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <Section surface="canvas" spacing="md">
            <Container className="space-y-6">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-body text-[0.75rem] font-medium text-ink-secondary"
              >
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-charcoal">Contact &amp; RFQ</span>
              </nav>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-[64ch]">
                  <Eyebrow>DIRECT ENGINEERING &amp; QUOTATION DESK</Eyebrow>
                  <Heading as="h1" variant="h1">
                    Contact Vasai East Plant
                  </Heading>
                  <Text variant="lead" tone="secondary">
                    Submit standard metric specifications, upload custom CAD
                    drawings, or reach our Vasai East engineering desk directly
                    by phone, WhatsApp, or email.
                  </Text>
                </div>

                <a
                  href={MAPS_QUERY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-border-strong bg-surface px-4 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press hover:border-charcoal shrink-0 w-fit"
                >
                  <MapPin className="h-4 w-4 text-orange-text" strokeWidth={1.7} aria-hidden="true" />
                  <span>Open Vasai East Plant in Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 text-ink-secondary" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>
            </Container>
          </Section>

          <Suspense
            fallback={
              <Section surface="canvas" spacing="lg">
                <Container>
                  <div className="h-96 rounded-[2px] border border-border-hairline bg-surface animate-pulse" />
                </Container>
              </Section>
            }
          >
            <HomepageEnquirySection />
          </Suspense>

          <Section surface="white" spacing="md" borderTop>
            <Container>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-[2px] border border-border-hairline bg-canvas/60 p-5 space-y-1.5">
                  <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                    PLANT ADDRESS
                  </p>
                  <p className="font-body text-[0.875rem] leading-6 text-charcoal">
                    {UNIPRO_COMPANY_FACTS.address}
                  </p>
                </div>

                <div className="rounded-[2px] border border-border-hairline bg-canvas/60 p-5 space-y-1.5">
                  <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                    DIRECT TELEPHONES
                  </p>
                  <p className="font-body text-[0.875rem] leading-6 font-semibold text-charcoal tabular-nums">
                    {UNIPRO_COMPANY_FACTS.phones.join(" · ")}
                  </p>
                  <p className="font-body text-[0.75rem] text-ink-secondary">
                    WhatsApp supported on +91 93236 18548
                  </p>
                </div>

                <div className="rounded-[2px] border border-border-hairline bg-canvas/60 p-5 space-y-1.5">
                  <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                    OFFICIAL EMAIL
                  </p>
                  <a
                    href={`mailto:${UNIPRO_COMPANY_FACTS.email}`}
                    className="font-body text-[0.875rem] leading-6 font-semibold text-charcoal underline underline-offset-4 hover:text-orange-text"
                  >
                    {UNIPRO_COMPANY_FACTS.email}
                  </a>
                  <p className="font-body text-[0.75rem] text-ink-secondary">
                    For RFQs, CAD drawings &amp; batch confirmations
                  </p>
                </div>
              </div>
            </Container>
          </Section>
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
