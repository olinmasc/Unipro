"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  ScrollReveal,
  Section,
  Text,
} from "@/components/ui";
import { IndustrialFluidField } from "@/components/three";
import { cn } from "@/lib/cn";
import { ColdForgingProcessScrubber } from "./ColdForgingProcessScrubber";

const CAPABILITY_TABS = [
  {
    index: "01",
    id: "forging",
    shortLabel: "Cold Forging & Threads",
    title: "Stated Cold Forging & Thread Rolling Equipment",
    summary:
      "Multi-Stage High Speed Cold Forge Machines (M3 to M16) and High Speed Thread Rolling Machines (M3 to M16), supporting twelve verified thread systems across stainless steel and high tensile alloys.",
    highlights: [
      { label: "Cold Forging Envelope", value: "M3 × 8 to M16 × 150" },
      { label: "Thread Rolling", value: "High-speed M3 to M16" },
      {
        label: "Thread Forms",
        value:
          "Metric Std/Fine, BSW/BSF/BSP, UNC/UNF/NPT, BA, Double Start, Self-Tapping",
      },
    ],
  },
  {
    index: "02",
    id: "quality",
    shortLabel: "Tooling, Dies & QC",
    title: "Tool Room, Carbide Die Management & QC Departments",
    summary:
      "Certified imported and Indian forging and threading tools, a dedicated in-house tool room for Carbide Die Management, and equipped finishing and quality control departments.",
    highlights: [
      { label: "Tooling Standard", value: "Certified imported & Indian tooling" },
      { label: "Tool Room", value: "Dedicated Carbide Die Management" },
      { label: "Inspection", value: "Equipped finishing & QC departments" },
    ],
  },
  {
    index: "03",
    id: "custom-cnc",
    shortLabel: "Custom Drawings & CNC",
    title: "Custom Drawings & Partial Forged – CNC Finished",
    summary:
      "Engineered fasteners manufactured directly to customer drawings alongside multi-axis CNC precision components for specialized industrial assemblies.",
    highlights: [
      { label: "Engineering Drawings", value: "Custom & non-standard profiles" },
      {
        label: "Multi-Axis CNC Jobs",
        value: "Knobs, Edge Grips, Knurled Inserts, Dowel Pins, Mould Inserts",
      },
      { label: "Hybrid Process", value: "Partial forged – CNC finished" },
    ],
  },
] as const;

const CORE_BASE_MATERIALS = [
  "Stainless Steel SS 304",
  "Stainless Steel SS 316",
  "SS 302 CHQ / SS 409 / SS 410",
  "High Tensile 8.8 / 10.9 / 12.9",
  "Mild Steel (MS)",
  "Super Duplex / Monel / Inconel / Titanium",
] as const;

const AVAILABLE_TREATMENTS = [
  "Solution Annealing",
  "Through Hardening",
  "Case Hardening",
  "Vacuum Hardening",
] as const;

const AVAILABLE_FINISHES = [
  "Natural Finish",
  "Oil Finish",
  "Blackodised",
  "Trivalent Blue",
  "Trivalent Yellow",
  "Olive Green",
  "Dacromet Coated",
  "Electro Polished",
  "Zinc Black",
  "Hot Dip Galvanized",
  "GI Plating",
  "Zinc Flake",
  "ENP",
] as const;

export function HomepageCapabilitiesSection() {
  const [activeTabId, setActiveTabId] =
    useState<(typeof CAPABILITY_TABS)[number]["id"]>("forging");
  const activeTab =
    CAPABILITY_TABS.find((t) => t.id === activeTabId) ?? CAPABILITY_TABS[0];

  return (
    <Section
      id="capabilities"
      surface="dark"
      spacing="lg"
      className="relative overflow-hidden scroll-mt-20 border-b border-[#3C3E39]"
    >
      <IndustrialFluidField tone="dark" className="z-0" />
      <Container className="relative z-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 Columns (static sticky outer wrapper; ScrollReveal inner to avoid sticky transform conflict) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <ScrollReveal variant="headline" className="space-y-5">
              <Eyebrow tone="accent-on-dark">
                03 / MANUFACTURING &amp; CAPABILITIES
              </Eyebrow>
              <Heading as="h2" variant="h2" className="text-[#F5F3EE]">
                Multi-stage cold forging, precision thread rolling, and CNC
                finishing.
              </Heading>
              <Text variant="lead" tone="secondary-on-dark" className="max-w-[54ch]">
                Built around an overall plant cold-forging envelope of M3 × 8 to
                M16 × 150, combining high-speed forming equipment with carbide die
                tooling and customer-drawing production.
              </Text>
              <div className="pt-2 flex flex-wrap gap-3">
                <ButtonLink
                  href="/#enquiry"
                  variant="primary"
                  size="md"
                  showArrow
                  magnetic
                >
                  Submit Custom Drawing RFQ
                </ButtonLink>
                <Link
                  href="/products"
                  transitionTypes={["nav-forward"]}
                  className="inline-flex h-11 items-center justify-center rounded-[2px] border border-[#575953] bg-transparent px-6 font-body text-[0.875rem] font-semibold text-[#F5F3EE] unipro-press unipro-hover-lift hover:border-[#F5F3EE] hover:bg-[#2F302D] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  View Product Catalogue
                </Link>
              </div>
            </ScrollReveal>
          </div>

          {/* Right 7 Columns: Interactive Capability Explorer */}
          <div className="lg:col-span-7 space-y-5">
            <div
              role="tablist"
              aria-label="Manufacturing capability pillars"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {CAPABILITY_TABS.map((tab) => {
                const isSelected = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    id={tab.id === "quality" ? "quality" : undefined}
                    onClick={() => {
                      if (tab.id !== activeTabId) {
                        setActiveTabId(tab.id);
                      }
                    }}
                    className={cn(
                      "relative flex min-h-[52px] items-center justify-between gap-2 rounded-[2px] border px-4 py-3 text-left unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      isSelected
                        ? "border-orange bg-[#2F302C] text-[#F5F3EE]"
                        : "border-[#3C3E39] bg-[#242522] text-[#C8C9C3] hover:border-[#8E908A] hover:text-[#F5F3EE]"
                    )}
                  >
                    <span className="font-body text-[0.8125rem] font-semibold">
                      {tab.shortLabel}
                    </span>
                    <span
                      className={cn(
                        "font-body text-[0.75rem] font-semibold tabular-nums",
                        isSelected ? "text-orange-on-dark" : "text-[#A8AAA5]"
                      )}
                    >
                      {tab.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-orange transition-transform duration-200 ease-[var(--ease-in-out)]",
                        isSelected ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div
              key={activeTab.id}
              role="tabpanel"
              className="unipro-panel-in border border-[#3C3E39] bg-[#2A2B28] p-6 md:p-7 rounded-[2px] space-y-6"
            >
              <div className="space-y-2.5">
                <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark tabular-nums">
                  {activeTab.index} · VERIFIED PLANT CAPABILITY
                </span>
                <h3 className="font-heading text-[1.25rem] md:text-[1.375rem] font-semibold text-[#F5F3EE]">
                  {activeTab.title}
                </h3>
                <p className="font-body text-[0.9375rem] leading-6 text-[#C8C9C3] max-w-[64ch]">
                  {activeTab.summary}
                </p>
              </div>

              <dl className="grid grid-cols-1 divide-y divide-[#3C3E39] border-t border-b border-[#3C3E39]">
                {activeTab.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3.5"
                  >
                    <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#C8C9C3]">
                      {item.label}
                    </dt>
                    <dd className="font-body text-[0.875rem] font-medium text-[#F5F3EE] sm:text-right">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Interactive 5-Stage Cold Forging Process Simulator */}
        <ColdForgingProcessScrubber />

        {/* Separated Materials & Surface Finishes Ledger (#materials) */}
        <ScrollReveal
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-b border-[#3C3E39] bg-[#262724] px-6 py-7 md:px-8 md:py-8 rounded-[2px]"
        >
          <div id="materials" className="scroll-mt-24 space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Base Material Grades (Per-Product Confirmation)
            </p>
            <div className="flex flex-wrap gap-2">
              {CORE_BASE_MATERIALS.map((mat) => (
                <span
                  key={mat}
                  className="inline-flex items-center rounded-[2px] border border-[#474943] bg-[#1F201D] px-3 py-1.5 font-body text-[0.8125rem] text-[#F5F3EE] transition-colors duration-150 hover:border-orange/70"
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Heat Treatments &amp; Surface Finishes
            </p>
            <div className="flex flex-wrap gap-2">
              {[...AVAILABLE_TREATMENTS, ...AVAILABLE_FINISHES].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center rounded-[2px] border border-[#474943] bg-[#1F201D] px-2.5 py-1 font-body text-[0.75rem] text-[#D8D7D2] transition-colors duration-150 hover:border-orange/70 hover:text-[#F5F3EE]"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="font-body text-[0.75rem] leading-5 text-[#C8C9C3] pt-1">
              Material grade, heat treatment, and surface finish compatibility
              are confirmed per fastener family on quotation review.
            </p>
          </div>
        </ScrollReveal>
      </Container>
    </Section>
  );
}
