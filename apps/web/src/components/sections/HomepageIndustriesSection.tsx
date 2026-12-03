"use client";

import { useEffect, useRef, useState } from "react";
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
import { usePrefersReducedMotion } from "@/lib/motion";
import { playMechanicalClick } from "@/lib/sound";

type SectorFilter =
  | "All"
  | "Energy & Infra"
  | "Mobility & Aerospace"
  | "Process & Medical"
  | "Industrial";

interface IndustrySectorEntry {
  name: string;
  group: Exclude<SectorFilter, "All">;
  application: string;
}

const LINKED_INDUSTRIES: readonly IndustrySectorEntry[] = [
  {
    name: "Oil & Gas",
    group: "Energy & Infra",
    application: "SS 316 studs, pressure-vessel bolting & corrosion-resistant hex fasteners",
  },
  {
    name: "Construction Infra",
    group: "Energy & Infra",
    application: "High tensile 8.8 / 10.9 & Hot Dip Galvanized structural bolting",
  },
  {
    name: "Automobile",
    group: "Mobility & Aerospace",
    application: "Multi-stage cold-forged chassis & powertrain socket head fasteners",
  },
  {
    name: "Fabrication",
    group: "Industrial",
    application: "Mild steel, Zinc plated & custom-length assembly bolts and nuts",
  },
  {
    name: "Aerospace",
    group: "Mobility & Aerospace",
    application: "Specialty alloys, Monel, Inconel & CNC-finished close-tolerance runs",
  },
  {
    name: "Solar Energy Infra",
    group: "Energy & Infra",
    application: "UV & coastal-corrosion SS 304/316 module mounting hardware",
  },
  {
    name: "Electrical & Electronics",
    group: "Industrial",
    application: "Precision M3–M6 CSK & button head machine screws & brass/SS hardware",
  },
  {
    name: "Pharmaceutical Infra",
    group: "Process & Medical",
    application: "Cleanroom SS 316 & electropolished low-profile button head screws",
  },
  {
    name: "Home Equipment",
    group: "Industrial",
    application: "Consistent-torque Trivalent Blue & Chrome-free plated fasteners",
  },
  {
    name: "Wind Energy Infra",
    group: "Energy & Infra",
    application: "Heavy Dacromet / Zinc Flake & high-tensile tower nacelle bolting",
  },
  {
    name: "Railways",
    group: "Mobility & Aerospace",
    application: "High-vibration split spring washers, studs & grade 10.9 fasteners",
  },
  {
    name: "Medical Equipment",
    group: "Process & Medical",
    application: "Miniature M3–M5 precision CNC-turned & stainless surgical fasteners",
  },
  {
    name: "Industrial Equipment",
    group: "Industrial",
    application: "Grade 12.9 Blackodised Allen socket screws & DIN 915 grub screws",
  },
  {
    name: "Ship Building",
    group: "Mobility & Aerospace",
    application: "Marine-grade Super Duplex & SS 316 saltwater-resistant hardware",
  },
  {
    name: "All Walks of Engineering",
    group: "Industrial",
    application: "Custom cold-forged blanks & drawing-based secondary CNC machining",
  },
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
    label: "Cold-Forged Catalogue",
    detail: "Interactive 3D inspection & custom CNC builds",
  },
  {
    value: "Vasai East, IN",
    label: "Manufacturing & Tool Room",
    detail: "Cold forging, thread rolling & QC departments",
  },
] as const;

function MarqueeBadgeCard({
  industry,
  displayIndex,
}: {
  industry: IndustrySectorEntry;
  displayIndex: number;
}) {
  return (
    <div
      tabIndex={0}
      className="group relative flex w-[270px] sm:w-[300px] shrink-0 flex-col justify-between gap-2.5 rounded-[2px] border border-border-strong bg-surface p-4 transition-colors duration-150 hover:border-charcoal hover:bg-orange-tint focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.75rem] font-semibold text-orange-text tabular-nums">
          {String(displayIndex + 1).padStart(2, "0")}
        </span>
        <span className="rounded-[2px] border border-border-hairline bg-canvas px-2 py-0.5 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-ink-secondary">
          {industry.group}
        </span>
      </div>

      <h3 className="font-heading text-[1rem] font-bold text-charcoal">
        {industry.name}
      </h3>

      <p className="font-body text-[0.75rem] leading-4 text-ink-secondary line-clamp-2 group-hover:text-charcoal group-focus-within:text-charcoal transition-colors">
        {industry.application}
      </p>
    </div>
  );
}

export function HomepageIndustriesSection() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [selectedSector, setSelectedSector] = useState<SectorFilter>("All");
  const rowOneRef = useRef<HTMLDivElement>(null);
  const rowTwoRef = useRef<HTMLDivElement>(null);

  const visibleIndustries =
    selectedSector === "All"
      ? LINKED_INDUSTRIES
      : LINKED_INDUSTRIES.filter((item) => item.group === selectedSector);

  const rowOneItems = LINKED_INDUSTRIES.slice(0, 8);
  const rowTwoItems = LINKED_INDUSTRIES.slice(8);

  // Subtle scroll-velocity acceleration on active Web Animations API marquee tracks
  useEffect(() => {
    if (prefersReducedMotion || selectedSector !== "All") return;

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let decayTimer = 0;

    const setRate = (rate: number) => {
      [rowOneRef.current, rowTwoRef.current].forEach((el) => {
        if (!el || typeof el.getAnimations !== "function") return;
        for (const anim of el.getAnimations()) {
          anim.playbackRate = rate;
        }
      });
    };

    const onScroll = () => {
      const now = performance.now();
      const dt = Math.max(16, now - lastTime);
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      lastTime = now;

      const speedBoost = Math.min(2.35, 1 + (dy / dt) * 0.45);
      setRate(speedBoost);

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        setRate(1);
      }, 140);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(decayTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [prefersReducedMotion, selectedSector]);

  return (
    <>
      {/* 15 Industries Served with Dual-Row Kinetic Velocity Marquee */}
      <Section
        id="industries"
        surface="canvas"
        spacing="lg"
        borderBottom
        className="scroll-mt-20 overflow-hidden"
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
                Fastener supply engineered for energy, mobility, process plants,
                and heavy fabrication. Hover or focus any sector badge to pause
                and inspect application scope.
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
                        playMechanicalClick();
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

          {selectedSector === "All" && !prefersReducedMotion ? (
            <div
              data-slot="industries-marquee"
              className="space-y-4 border-t border-b border-border-hairline py-6"
            >
              {/* Row 1 — Continuous Left Stream */}
              <div className="unipro-marquee-row relative overflow-hidden">
                <div
                  ref={rowOneRef}
                  className="unipro-marquee-track-left flex w-max gap-4"
                >
                  {[...rowOneItems, ...rowOneItems].map((industry, idx) => (
                    <MarqueeBadgeCard
                      key={`r1-${industry.name}-${idx}`}
                      industry={industry}
                      displayIndex={idx % rowOneItems.length}
                    />
                  ))}
                </div>
              </div>

              {/* Row 2 — Counter-Flow Right Stream */}
              <div className="unipro-marquee-row relative overflow-hidden">
                <div
                  ref={rowTwoRef}
                  className="unipro-marquee-track-right flex w-max gap-4"
                >
                  {[...rowTwoItems, ...rowTwoItems].map((industry, idx) => (
                    <MarqueeBadgeCard
                      key={`r2-${industry.name}-${idx}`}
                      industry={industry}
                      displayIndex={8 + (idx % rowTwoItems.length)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div
              key={selectedSector}
              className="unipro-panel-in border-t border-charcoal bg-surface"
            >
              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {visibleIndustries.map((industry, idx) => (
                  <li
                    key={industry.name}
                    className="group flex flex-col justify-between gap-2 border-b border-border-hairline px-5 py-4 transition-colors duration-150 hover:bg-orange-tint sm:border-r"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[0.75rem] font-semibold text-orange-text tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                          {industry.name}
                        </span>
                      </div>
                      <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-ink-muted">
                        {industry.group}
                      </span>
                    </div>
                    <p className="font-body text-[0.75rem] text-ink-secondary">
                      {industry.application}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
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
