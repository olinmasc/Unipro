"use client";

import { useState } from "react";
import {
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  ScrollReveal,
  Section,
  StaggerGrid,
  StaggerItem,
  Text,
} from "@/components/ui";
import { cn } from "@/lib/cn";

type SectorFilter =
  | "All"
  | "Energy & Infra"
  | "Mobility & Aerospace"
  | "Process & Medical"
  | "Industrial";

const LINKED_INDUSTRIES: Array<{ name: string; group: Exclude<SectorFilter, "All"> }> = [
  { name: "Oil & Gas", group: "Energy & Infra" },
  { name: "Construction Infra", group: "Energy & Infra" },
  { name: "Automobile", group: "Mobility & Aerospace" },
  { name: "Fabrication", group: "Industrial" },
  { name: "Aerospace", group: "Mobility & Aerospace" },
  { name: "Solar Energy Infra", group: "Energy & Infra" },
  { name: "Electrical & Electronics", group: "Industrial" },
  { name: "Pharmaceutical Infra", group: "Process & Medical" },
  { name: "Home Equipment", group: "Industrial" },
  { name: "Wind Energy Infra", group: "Energy & Infra" },
  { name: "Railways", group: "Mobility & Aerospace" },
  { name: "Medical Equipment", group: "Process & Medical" },
  { name: "Industrial Equipment", group: "Industrial" },
  { name: "Ship Building", group: "Mobility & Aerospace" },
  { name: "All Walks of Engineering", group: "Industrial" },
];

const SECTOR_FILTERS: readonly SectorFilter[] = [
  "All",
  "Energy & Infra",
  "Mobility & Aerospace",
  "Process & Medical",
  "Industrial",
];

const HERITAGE_SNAPSHOT = [
  {
    value: "2000",
    label: "Year Established",
    detail: "Formerly known as AVS Fasteners",
  },
  {
    value: "M3 × 8 – M16 × 150",
    label: "Overall Plant Envelope",
    detail: "Per-diameter length schedules confirmed via RFQ",
  },
  {
    value: "8 Core Families",
    label: "Phase 1 3D Catalogue",
    detail: "Interactive cinematic 3D inspection & specs",
  },
  {
    value: "Vasai East, IN",
    label: "Manufacturing & Tool Room",
    detail: "Cold forging, thread rolling & QC departments",
  },
] as const;

export function HomepageIndustriesSection() {
  const [selectedSector, setSelectedSector] = useState<SectorFilter>("All");

  const visibleIndustries =
    selectedSector === "All"
      ? LINKED_INDUSTRIES
      : LINKED_INDUSTRIES.filter((item) => item.group === selectedSector);

  return (
    <>
      {/* 15 Verified Catalogue-Linked Industries with Interactive Filter */}
      <Section
        id="industries"
        surface="canvas"
        spacing="lg"
        borderBottom
        className="scroll-mt-20"
      >
        <Container className="space-y-8 md:space-y-10">
          <ScrollReveal
            variant="headline"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="space-y-2.5 max-w-[58ch]">
              <Eyebrow>04 / LINKED INDUSTRIES</Eyebrow>
              <Heading as="h2" variant="h2">
                Serving Fifteen Industrial &amp; Engineering Sectors
              </Heading>
              <Text variant="body-sm" tone="secondary">
                Fastener supply across infrastructure, mobility, energy,
                process, and precision equipment applications.
              </Text>
            </div>

            <div
              role="group"
              aria-label="Filter industries by sector"
              className="flex flex-wrap items-center gap-1.5 lg:shrink-0"
            >
              {SECTOR_FILTERS.map((sector) => {
                const isActive = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      if (selectedSector !== sector) {
                        setSelectedSector(sector);
                      }
                    }}
                    className={cn(
                      "inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-3 font-body text-[0.75rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      isActive
                        ? "border-charcoal bg-charcoal text-ink-on-dark"
                        : "border-border-hairline bg-surface text-charcoal hover:border-charcoal"
                    )}
                  >
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{sector === "All" ? "All 15 Sectors" : sector}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          <div
            key={selectedSector}
            className="unipro-panel-in border-t border-charcoal bg-surface"
          >
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {visibleIndustries.map((industry, idx) => (
                <li
                  key={industry.name}
                  className="group flex items-center justify-between gap-4 border-b border-border-hairline px-5 py-4 transition-colors duration-150 hover:bg-orange-tint sm:border-r"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="font-body text-[0.75rem] font-semibold text-orange-text tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                      {industry.name}
                    </span>
                  </div>
                  <span className="font-body text-[0.75rem] font-medium uppercase tracking-[0.06em] text-ink-muted">
                    {industry.group}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      {/* Company Introduction & Verified Heritage Strip */}
      <Section
        id="about"
        surface="canvas"
        spacing="lg"
        borderBottom
        className="scroll-mt-20"
      >
        <Container className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <ScrollReveal variant="headline" className="lg:col-span-5 space-y-3">
              <Eyebrow>05 / ABOUT UNIPRO FASTENERS</Eyebrow>
              <Heading as="h2" variant="h2">
                Established in 2000. Precision cold forging from Vasai East.
              </Heading>
            </ScrollReveal>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3 max-w-[64ch]">
                <Text variant="body" tone="secondary">
                  <strong className="font-semibold text-charcoal">
                    Unipro Fasteners Pvt. Ltd.
                  </strong>{" "}
                  (formerly known as AVS Fasteners) was established in 2000 to
                  manufacture stainless steel and high tensile industrial
                  fasteners using multi-stage high-speed cold-forge technology.
                </Text>
                <Text variant="body" tone="secondary">
                  Alongside standard core fastener families across the M3 to M16
                  cold-forging envelope, Unipro manufactures specialized and
                  partial forged – CNC finished components built directly to
                  customer engineering drawings.
                </Text>
              </div>

              <HairlineDivider />

              <StaggerGrid>
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-border-hairline bg-surface divide-y sm:divide-y-0 lg:divide-x divide-border-hairline rounded-[2px]">
                  {HERITAGE_SNAPSHOT.map((cell, index) => (
                    <StaggerItem
                      key={cell.label}
                      index={index}
                      className={cn(
                        "p-4 md:p-5 space-y-1 transition-colors duration-150 hover:bg-canvas/50",
                        index < 2 ? "sm:border-b sm:border-border-hairline lg:border-b-0" : "",
                        index % 2 === 1 ? "sm:border-l sm:border-border-hairline lg:border-l-0" : ""
                      )}
                    >
                      <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-secondary">
                        {cell.label}
                      </dt>
                      <dd className="font-heading text-[1.0625rem] font-bold text-charcoal tabular-nums">
                        {cell.value}
                      </dd>
                      <dd className="font-body text-[0.75rem] leading-5 text-ink-muted">
                        {cell.detail}
                      </dd>
                    </StaggerItem>
                  ))}
                </dl>
              </StaggerGrid>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
