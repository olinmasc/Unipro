import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  Section,
  Text,
} from "@/components/ui";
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
    <Section surface="canvas" spacing="none" className="pt-10 pb-0 md:pt-14 lg:pt-16">
      <Container>
        {/* Asymmetric 7 / 5 Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 lg:pb-16">
          <div className="lg:col-span-7 space-y-6">
            <div data-enter style={{ animationDelay: "20ms" }}>
              <Eyebrow>INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000</Eyebrow>
            </div>

            <Heading as="h1" variant="display-xl" className="overflow-hidden">
              <span data-enter className="inline-block" style={{ animationDelay: "60ms" }}>
                Precision.
              </span>{" "}
              <span data-enter className="inline-block" style={{ animationDelay: "130ms" }}>
                Reliability.
              </span>{" "}
              <span data-enter className="inline-block text-orange-text" style={{ animationDelay: "200ms" }}>
                Engineering.
              </span>
            </Heading>

            <div data-enter style={{ animationDelay: "260ms" }}>
              <Text variant="lead" tone="secondary" measure>
                Manufacturers of stainless steel and high tensile fasteners,
                combining multi-stage cold-forging technology with
                engineering-focused custom solutions.
              </Text>
            </div>

            <div
              data-enter
              style={{ animationDelay: "320ms" }}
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
              >
                Request a Quotation
              </ButtonLink>
            </div>
          </div>

          <div data-enter style={{ animationDelay: "90ms" }} className="lg:col-span-5">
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
                <dt className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                  {cell.label}
                </dt>
                <dd className="font-heading text-[1.0625rem] leading-6 font-semibold text-charcoal tabular-nums">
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
