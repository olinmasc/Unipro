import {
  ButtonLink,
  Container,
  Eyebrow,
  Section,
  Text,
} from "@/components/ui";
import { IndustrialFluidField } from "@/components/three";
import { HeroBlueprintVisual } from "./HeroBlueprintVisual";

const HERO_TRUST_CELLS = [
  {
    label: "Heritage & Plant",
    value: "Est. 2000 · Vasai East Plant",
    note: "Formerly AVS Fasteners · Dedicated Carbide Die Room",
  },
  {
    label: "Forging Envelope",
    value: "M3 × 8 to M16 × 150 Forging Envelope",
    note: "High-speed multi-stage cold forging & thread rolling",
  },
  {
    label: "Thread Capabilities",
    value: "12 Thread Systems",
    note: "Metric Std/Fine, BSW/BSF/BSP, UNC/UNF/NPT, BA & Double Start",
  },
  {
    label: "Alloy Grades",
    value: "SS 304/316 & High Tensile 8.8–12.9",
    note: "Plus SS 302 CHQ, SS 409/410, Mild Steel & Specialty Alloys",
  },
  {
    label: "Engineering Runs",
    value: "Custom CAD-to-Component Manufacturing",
    note: "Partial forged – CNC finished builds to customer drawings",
  },
] as const;

export function HeroSection() {
  return (
    <Section
      surface="canvas"
      spacing="none"
      className="relative overflow-hidden pt-10 pb-8 md:pt-14 md:pb-10 lg:pt-16"
    >
      <IndustrialFluidField tone="light" className="z-0" />
      <Container className="relative z-10">
        {/* Asymmetric 7 / 5 Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 lg:pb-16">
          <div className="lg:col-span-7 space-y-6">
            <div data-enter style={{ animationDelay: "15ms" }}>
              <Eyebrow>INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000 · VASAI EAST</Eyebrow>
            </div>

            <h1 className="max-w-[20ch] font-heading text-[2.05rem] sm:text-[2.65rem] lg:text-[3.1rem] xl:text-[3.35rem] leading-[1.08] tracking-[-0.025em] font-bold text-charcoal">
              <span className="inline-block overflow-hidden align-bottom pb-0.5">
                <span data-headline-enter className="inline-block" style={{ animationDelay: "40ms" }}>
                  High-Speed Cold-Forged Stainless &amp; High-Tensile Fasteners
                </span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom pb-0.5">
                <span
                  data-headline-enter
                  className="inline-block text-orange-text"
                  style={{ animationDelay: "120ms" }}
                >
                  — Engineered to Tolerance Since 2000.
                </span>
              </span>
            </h1>

            <div data-enter style={{ animationDelay: "190ms" }}>
              <Text variant="lead" tone="secondary" className="max-w-[56ch]">
                Precision cold-forged and CNC-finished bolts, socket screws,
                nuts, washers, and custom studs engineered for oil &amp; gas,
                automotive, infrastructure, and heavy machinery assemblies.
              </Text>
            </div>

            <div
              data-enter
              style={{ animationDelay: "240ms" }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 pt-2"
            >
              <ButtonLink
                href="#cinematic-showcase"
                variant="secondary"
                size="lg"
                showArrow
              >
                Explore 3D Showcase
              </ButtonLink>

              <ButtonLink
                href="#enquiry"
                variant="primary"
                size="lg"
                magnetic
              >
                Request a Quotation
              </ButtonLink>
            </div>
          </div>

          <div data-enter style={{ animationDelay: "70ms" }} className="lg:col-span-5">
            <HeroBlueprintVisual />
          </div>
        </div>

        {/* 5-Pillar Plant Trust & Capabilities Strip */}
        <div
          aria-label="Plant trust and manufacturing capabilities"
          className="border-t-2 border-charcoal border-b border-border-hairline bg-surface"
        >
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-border-hairline">
            {HERO_TRUST_CELLS.map((cell, index) => (
              <div
                key={cell.label}
                className={[
                  "p-4 md:p-5 space-y-1",
                  index < 4 ? "sm:border-b sm:border-border-hairline lg:border-b-0" : "",
                  index % 2 === 1 ? "sm:border-l sm:border-border-hairline lg:border-l-0" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <dt className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
                  {cell.label}
                </dt>
                <dd className="font-heading text-[0.9375rem] leading-5 font-bold text-charcoal tabular-nums">
                  {cell.value}
                </dd>
                <dd className="font-body text-[0.75rem] leading-4 text-ink-secondary pt-0.5">
                  {cell.note}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </Section>
  );
}
