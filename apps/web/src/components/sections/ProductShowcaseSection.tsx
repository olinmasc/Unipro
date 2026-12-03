import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  Section,
  Text,
} from "@/components/ui";
import { PHASE_ONE_PRODUCT_FAMILIES } from "@/data/product-families";
import { ProductFamilySchematic } from "./ProductFamilySchematic";

export function ProductShowcaseSection() {
  return (
    <Section
      id="core-products"
      surface="canvas"
      spacing="lg"
      borderBottom
    >
      <Container className="space-y-10 md:space-y-12">
        {/* Editorial Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <Eyebrow>02 / CORE PRODUCT DIRECTORY</Eyebrow>
            <Heading as="h2" variant="h2">
              Eight Core Fastener Families
            </Heading>
            <Text variant="lead" tone="secondary" measure>
              Our Phase 1 catalogue centers on eight foundational fastener
              families, backed by catalogue dimensional references where
              available and interactive 3D engineering inspection.
            </Text>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-2.5">
            <ButtonLink
              href="/products"
              variant="secondary"
              size="md"
              showArrow
            >
              Explore All Products
            </ButtonLink>
            <span className="font-body text-[0.75rem] font-medium text-ink-secondary lg:text-right">
              Standard mappings &amp; dimensions subject to verification
            </span>
          </div>
        </div>

        <HairlineDivider />

        {/* 8-Family Responsive Grid (1 col mobile / 2 cols tablet / 4x2 desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PHASE_ONE_PRODUCT_FAMILIES.map((family) => (
            <article
              key={family.id}
              id={`family-${family.id}`}
              className="group relative flex flex-col scroll-mt-24"
            >
              <div className="relative flex flex-1 flex-col border border-border-hairline bg-surface rounded-[2px] transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-translate-y-0.5 group-hover:border-charcoal group-hover:shadow-[0_10px_28px_-14px_rgba(36,37,34,0.24)]">
                {/* Animated Top Industrial Orange Hover Accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-orange transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100"
                />

              {/* Uniform 4:3 Clickable Technical Schematic Frame */}
              <Link
                href={family.route}
                aria-label={`View ${family.name} product page`}
                className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border-hairline bg-surface focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
              >
                <div className="h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.02]">
                  <ProductFamilySchematic
                    familyId={family.id}
                    familyName={family.name}
                  />
                </div>
                <span className="absolute top-3 left-3 border border-border-hairline bg-canvas px-2 py-0.5 font-body text-[0.6875rem] font-semibold tracking-[0.06em] text-charcoal tabular-nums rounded-[2px]">
                  {family.index}
                </span>
                {family.cinematicAvailable && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 border border-charcoal bg-charcoal px-2 py-0.5 font-body text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-ink-on-dark rounded-[2px]">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                      aria-hidden="true"
                    />
                    Cinematic 3D
                  </span>
                )}
                <span className="absolute bottom-2.5 right-3 bg-surface/95 px-1.5 py-0.5 font-body text-[0.625rem] font-medium uppercase tracking-[0.06em] text-ink-secondary border border-border-hairline rounded-[2px]">
                  Technical Schematic
                </span>
              </Link>

              {/* Discreet Schematic Disclaimer */}
              <p className="border-b border-border-hairline bg-canvas/60 px-5 py-1.5 font-body text-[0.6875rem] leading-4 text-ink-secondary">
                Illustrative geometry · Not to scale
              </p>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <Heading as="h3" variant="h4">
                      <Link
                        href={family.route}
                        className="transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                      >
                        {family.name}
                      </Link>
                    </Heading>
                    <p className="font-body text-[0.75rem] font-semibold text-orange-text">
                      {family.catalogueLabel}
                    </p>
                  </div>

                  <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                    {family.summary}
                  </p>

                  <p className="font-body text-[0.75rem] leading-4 text-ink-muted border-l-2 border-border-strong pl-2.5 tabular-nums">
                    {family.specStatus}
                  </p>
                </div>

                <div className="border-t border-border-hairline pt-3.5 space-y-2.5">
                  <p className="font-body text-[0.6875rem] leading-4 text-ink-secondary">
                    {family.availabilityNote}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={family.route}
                      aria-label={`View Product — ${family.name}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 font-body text-[0.8125rem] font-semibold text-charcoal transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                    >
                      <span>{family.actionLabel}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </Link>

                    {family.cinematicAvailable && (
                      <Link
                        href={`${family.route}#cinematic-stage`}
                        aria-label={`Inspect ${family.name} in 3D`}
                        className="inline-flex min-h-[32px] items-center border border-charcoal bg-charcoal px-2.5 rounded-[2px] font-body text-[0.6875rem] font-semibold text-ink-on-dark transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                      >
                        Inspect in 3D
                      </Link>
                    )}
                  </div>
                </div>
              </div>
              </div>
            </article>
          ))}
        </div>

        {/* Progressive Catalogue Scope Notice */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-border-strong bg-surface px-5 py-4 md:px-6 md:py-5 rounded-[2px]">
          <div className="space-y-1 max-w-[76ch]">
            <Eyebrow>PROGRESSIVE CATALOGUE EXPANSION</Eyebrow>
            <Text variant="body-sm" tone="secondary">
              Additional catalogue fastener categories and multi-axis CNC
              components will be introduced progressively after specification
              verification. Custom fasteners can be manufactured to customer
              engineering drawings.
            </Text>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <ButtonLink
              href="/products"
              variant="secondary"
              size="sm"
              showArrow
              className="w-fit"
            >
              Browse Catalogue
            </ButtonLink>
            <ButtonLink
              href="/#enquiry"
              variant="outline"
              size="sm"
              showArrow
              className="w-fit"
            >
              Technical Enquiry
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
