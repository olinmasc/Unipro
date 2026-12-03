import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  Section,
  Text,
} from "@/components/ui";
import { IndustrialFluidField } from "@/components/three";
import { HeroBlueprintVisual } from "./HeroBlueprintVisual";

const HERO_SPEC_CELLS = [
  {
    label: "Overall product range",
    value: "M3 × 8 to M16 × 150",
    note: "Overall manufacturing envelope; per-diameter lengths confirmed on enquiry.",
  },
  {
    label: "Core technology",
    value: "Multi-stage cold forging",
    note: "High-speed cold forging and thread rolling operations.",
  },
  {
    label: "Core focus",
    value: "Stainless steel and high tensile fasteners",
    note: "SS 304, SS 316 and high tensile grades 8.8, 10.9, 12.9.",
  },
  {
    label: "Custom work",
    value: "Engineered fastener solutions",
    note: "Manufactured to customer engineering drawings.",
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
              <Eyebrow>INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000</Eyebrow>
            </div>

            <Heading as="h1" variant="display-xl" className="max-w-[14ch]">
              <span className="inline-block overflow-hidden align-bottom pb-1">
                <span data-headline-enter className="inline-block" style={{ animationDelay: "40ms" }}>
                  Precision.
                </span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom pb-1">
                <span data-headline-enter className="inline-block" style={{ animationDelay: "95ms" }}>
                  Reliability.
                </span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom pb-1">
                <span
                  data-headline-enter
                  className="inline-block text-orange-text"
                  style={{ animationDelay: "150ms" }}
                >
                  Engineering.
                </span>
              </span>
            </Heading>

            <div data-enter style={{ animationDelay: "200ms" }}>
              <Text variant="lead" tone="secondary" className="max-w-[54ch]">
                Manufacturers of stainless steel and high tensile fasteners,
                combining multi-stage cold forging with custom engineering
                specifications.
              </Text>
            </div>

            <div
              data-enter
              style={{ animationDelay: "255ms" }}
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

        {/* Hero Specification Strip (4 concise cells) */}
        <div
          aria-label="Core manufacturing specifications summary"
          className="border-t border-charcoal border-b border-border-hairline bg-surface"
        >
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-border-hairline">
            {HERO_SPEC_CELLS.map((cell, index) => (
              <div
                key={cell.label}
                className={[
                  "p-5 md:p-6 space-y-1.5",
                  // Clean internal borders for 2x2 tablet layout without double lines
                  index < 2 ? "sm:border-b sm:border-border-hairline lg:border-b-0" : "",
                  index % 2 === 1 ? "sm:border-l sm:border-border-hairline lg:border-l-0" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                  {cell.label}
                </dt>
                <dd className="font-heading text-[1.0625rem] leading-6 font-semibold text-charcoal tabular-nums">
                  {cell.value}
                </dd>
                <dd className="font-body text-[0.8125rem] leading-5 text-ink-secondary pt-0.5">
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
