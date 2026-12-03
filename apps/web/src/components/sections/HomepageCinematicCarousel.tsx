"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  CinematicProductViewer,
  getRegisteredProduct,
} from "@/components/three";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  ScrollReveal,
  Section,
  Text,
} from "@/components/ui";
import {
  DEFAULT_ALLEN_BOLT_DIAMETER,
  formatAllenDimensionMm,
  getAllenBoltDimensionByDiameter,
} from "@/data/allen-bolt-dimensions";
import {
  DEFAULT_BUTTON_HEAD_DIAMETER,
  formatButtonHeadMetricMm,
  formatButtonHeadPitchMm,
  getButtonHeadDimensionByDiameter,
} from "@/data/button-head-dimensions";
import {
  DEFAULT_CSK_BOLT_DIAMETER,
  formatCskHeadMetricMm,
  formatCskKeyEngagementMm,
  formatCskPitchMm,
  formatCskSocketMm,
  getCskBoltDimensionByDiameter,
} from "@/data/csk-bolt-dimensions";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
} from "@/data/hex-bolt-dimensions";
import {
  DEFAULT_HEX_NUT_DIAMETER,
  formatHexNutCornersMm,
  formatHexNutFlatsOrHeightMm,
  formatHexNutPitchMm,
  getHexNutDimensionByDiameter,
} from "@/data/hex-nut-dimensions";
import {
  PHASE_ONE_PRODUCT_FAMILIES,
  type ProductFamilyId,
} from "@/data/product-families";
import { cn } from "@/lib/cn";

function getFeaturedSpecsSummary(
  productId: ProductFamilyId
): Array<{ label: string; value: string }> {
  if (productId === "hex-bolts") {
    const s = getHexBoltDimensionByDiameter(DEFAULT_HEX_BOLT_DIAMETER);
    return [
      { label: "Sample Size", value: s.diameter },
      { label: "Pitch (P)", value: `${formatPitchMm(s.P)} mm` },
      { label: "Head (k)", value: `${formatHeadHeightMm(s.k)} mm` },
      { label: "Flats (s)", value: `${formatAcrossFlatsMm(s.s)} mm` },
    ];
  }
  if (productId === "allen-bolts") {
    const s = getAllenBoltDimensionByDiameter(DEFAULT_ALLEN_BOLT_DIAMETER);
    return [
      { label: "Sample Size", value: s.diameter },
      { label: "Head Ø (dk)", value: `${formatAllenDimensionMm(s.dkMax)} mm` },
      { label: "Socket (s)", value: `${formatAllenDimensionMm(s.s)} mm` },
      { label: "Min. Key (t)", value: `${formatAllenDimensionMm(s.t)} mm` },
    ];
  }
  if (productId === "csk-bolts") {
    const s = getCskBoltDimensionByDiameter(DEFAULT_CSK_BOLT_DIAMETER);
    return [
      { label: "Sample Size", value: s.diameter },
      { label: "Pitch (P)", value: `${formatCskPitchMm(s.P)} mm` },
      { label: "Head Ø (dk)", value: `${formatCskHeadMetricMm(s.dkMax)} mm` },
      {
        label: "Socket / Key",
        value: `${formatCskSocketMm(s.s)} / ${formatCskKeyEngagementMm(s.t)} mm`,
      },
    ];
  }
  if (productId === "button-head-screws") {
    const s = getButtonHeadDimensionByDiameter(DEFAULT_BUTTON_HEAD_DIAMETER);
    return [
      { label: "Sample Size", value: s.diameter },
      { label: "Pitch (P)", value: `${formatButtonHeadPitchMm(s.P)} mm` },
      {
        label: "Head Ø (dk)",
        value: `${formatButtonHeadMetricMm(s.dkMax)} mm`,
      },
      { label: "Socket (s)", value: `${formatButtonHeadMetricMm(s.s)} mm` },
    ];
  }
  if (productId === "hex-nuts") {
    const s = getHexNutDimensionByDiameter(DEFAULT_HEX_NUT_DIAMETER);
    return [
      { label: "Sample Size", value: s.diameter },
      { label: "Pitch (P)", value: `${formatHexNutPitchMm(s.P)} mm` },
      {
        label: "Flats / Height",
        value: `${formatHexNutFlatsOrHeightMm(s.s)} / ${formatHexNutFlatsOrHeightMm(s.m)} mm`,
      },
      { label: "Corners (e min)", value: `${formatHexNutCornersMm(s.eMin)} mm` },
    ];
  }
  return [];
}

/**
 * Flagship Frontpage Cinematic 3D Product Carousel showcasing all eight
 * Phase 1 Unipro product families in dark studio lighting with sequential
 * macro inspection, coaxial explosion, and direct links to full specs & RFQ.
 */
export function HomepageCinematicCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = PHASE_ONE_PRODUCT_FAMILIES.length;
  const activeProduct = PHASE_ONE_PRODUCT_FAMILIES[activeIndex];
  const prevProduct = PHASE_ONE_PRODUCT_FAMILIES[(activeIndex - 1 + total) % total];
  const nextProduct = PHASE_ONE_PRODUCT_FAMILIES[(activeIndex + 1) % total];
  const registryEntry = getRegisteredProduct(activeProduct.id);
  const featuredSpecs = getFeaturedSpecsSummary(activeProduct.id);

  const selectIndex = (nextIdx: number) => {
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  return (
    <Section
      id="cinematic-showcase"
      surface="canvas"
      spacing="lg"
      borderBottom
      className="scroll-mt-20"
    >
      <Container className="space-y-7 md:space-y-8">
        {/* Carousel Editorial Header + Slide Navigation */}
        <ScrollReveal
          variant="headline"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-[60ch]">
            <Eyebrow tone="accent">
              01 / INTERACTIVE 3D PRODUCT SHOWCASE
            </Eyebrow>
            <Heading as="h2" variant="h2">
              Eight Core Fasteners in Cinematic 3D
            </Heading>
            <Text variant="lead" tone="secondary">
              Press <strong className="font-semibold text-charcoal">Play</strong>{" "}
              for coaxial macro sweeps, or orbit, explode, and switch fasteners
              directly on stage.
            </Text>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-body text-[0.8125rem] font-semibold text-charcoal tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")}{" "}
              <span className="text-ink-muted">/ 0{total}</span>
            </span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectIndex(activeIndex - 1)}
                aria-label={`Previous product: ${prevProduct.name}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-border-strong bg-surface text-charcoal unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => selectIndex(activeIndex + 1)}
                aria-label={`Next product: ${nextProduct.name}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-charcoal bg-charcoal text-ink-on-dark unipro-press transition-[background-color,transform] duration-150 hover:bg-charcoal/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* 8-Product Quick-Switch Carousel Strip */}
        <div
          role="tablist"
          aria-label="Select Phase 1 product for 3D showcase"
          className="flex items-stretch gap-2 overflow-x-auto pb-1"
        >
          {PHASE_ONE_PRODUCT_FAMILIES.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectIndex(idx)}
                className={cn(
                  "relative inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[2px] border px-3.5 font-body text-[0.8125rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                  isSelected
                    ? "border-charcoal bg-charcoal text-ink-on-dark"
                    : "border-border-hairline bg-surface text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                )}
              >
                <span
                  className={cn(
                    "text-[0.75rem] tabular-nums",
                    isSelected ? "text-orange-on-dark" : "text-ink-muted"
                  )}
                >
                  {item.index}
                </span>
                <span>{item.name}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[2px] origin-left bg-orange transition-transform duration-200 ease-[var(--ease-in-out)]",
                    isSelected ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Main Split Carousel Stage: 8 Cols Live Dark-Studio Viewer + 4 Cols Flattened Engineering Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-8 min-w-0">
            <CinematicProductViewer
              key={activeProduct.id}
              productId={activeProduct.id}
            />
          </div>

          <div
            key={activeProduct.id}
            className="lg:col-span-4 min-w-0 flex flex-col justify-between border border-border-strong bg-surface p-5 md:p-6 rounded-[2px] gap-6 unipro-panel-in"
          >
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
                    {activeProduct.index} / {activeProduct.productFamily}
                  </span>
                  <span className="border border-border-hairline bg-canvas px-2 py-0.5 font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-ink-secondary rounded-[2px]">
                    {activeProduct.hasCatalogueReference
                      ? "Table Verified"
                      : "Enquiry Specs"}
                  </span>
                </div>
                <Heading as="h3" variant="h3">
                  {activeProduct.name}
                </Heading>
                <p className="font-body text-[0.875rem] leading-6 text-ink-secondary">
                  {activeProduct.engineeringOverview}
                </p>
              </div>

              <HairlineDivider />

              {featuredSpecs.length > 0 ? (
                <div className="space-y-2.5">
                  <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Transcribed Reference Snapshot
                  </p>
                  <dl className="grid grid-cols-2 border-t border-b border-border-hairline divide-y divide-x divide-border-hairline bg-canvas/35">
                    {featuredSpecs.map((spec) => (
                      <div key={spec.label} className="px-3 py-2.5">
                        <dt className="font-body text-[0.75rem] text-ink-secondary">
                          {spec.label}
                        </dt>
                        <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="font-body text-[0.75rem] leading-5 text-ink-muted">
                    Full size table ({registryEntry.supportedDiameters?.[0]}–
                    {
                      registryEntry.supportedDiameters?.[
                        (registryEntry.supportedDiameters?.length ?? 1) - 1
                      ]
                    }
                    ) on the product page · Custom tolerances confirmed on RFQ.
                  </p>
                </div>
              ) : (
                <div className="border-l-2 border-orange pl-3.5 py-1 space-y-1">
                  <p className="font-body text-[0.8125rem] font-semibold text-charcoal">
                    Illustrative 3D Model · Technical Enquiry
                  </p>
                  <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                    {activeProduct.verificationStatus}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-2.5">
                <ButtonLink
                  href={activeProduct.route}
                  transitionTypes={["nav-forward"]}
                  variant="secondary"
                  size="md"
                  showArrow
                  className="w-full justify-center"
                >
                  Open Full Specs &amp; Sizes
                </ButtonLink>
                <ButtonLink
                  href={`/?product=${activeProduct.id}#enquiry`}
                  variant="primary"
                  size="md"
                  showArrow
                  magnetic
                  className="w-full justify-center"
                >
                  Request Quotation
                </ButtonLink>
              </div>

              {/* Clean Prev / Next Footer Links */}
              <div className="flex items-center justify-between gap-2 border-t border-border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => selectIndex(activeIndex - 1)}
                  className="inline-flex items-center gap-1 font-body text-[0.75rem] font-semibold text-ink-secondary transition-colors hover:text-charcoal cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>{prevProduct.name}</span>
                </button>
                <Link
                  href="/products"
                  transitionTypes={["nav-forward"]}
                  className="font-body text-[0.75rem] font-semibold text-orange-text hover:underline"
                >
                  All 8 Products
                </Link>
                <button
                  type="button"
                  onClick={() => selectIndex(activeIndex + 1)}
                  className="inline-flex items-center gap-1 font-body text-[0.75rem] font-semibold text-ink-secondary transition-colors hover:text-charcoal cursor-pointer"
                >
                  <span>{nextProduct.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
