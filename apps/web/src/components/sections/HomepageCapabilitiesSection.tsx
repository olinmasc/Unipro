"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Heading,
  Section,
  Text,
} from "@/components/ui";
import { cn } from "@/lib/cn";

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
      className="scroll-mt-20 border-b border-[#3C3E39]"
    >
      <Container className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 Columns */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <Eyebrow tone="accent">03 / MANUFACTURING &amp; CAPABILITIES</Eyebrow>
            <Heading as="h2" variant="h2" className="text-[#F5F3EE]">
              Multi-stage cold forging, precision thread rolling, and CNC
              finishing.
            </Heading>
            <Text variant="lead" className="text-[#C8C9C3]">
              Built around an overall plant cold-forging envelope of M3 × 8 to
              M16 × 150, combining high-speed forming equipment with carbide die
              tooling and customer-drawing production.
            </Text>
            <div className="pt-2 flex flex-wrap gap-3">
              <ButtonLink href="/#enquiry" variant="primary" size="md" showArrow>
                Submit Custom Drawing RFQ
              </ButtonLink>
              <Link
                href="/products"
                className="inline-flex h-11 items-center justify-center rounded-[2px] border border-[#575953] bg-transparent px-6 font-body text-[0.875rem] font-semibold text-[#F5F3EE] transition-all duration-150 hover:-translate-y-[1px] hover:border-[#F5F3EE] hover:bg-[#2F302D] active:translate-y-[1px] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                View Product Catalogue
              </Link>
            </div>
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
                      "flex min-h-[52px] items-center justify-between gap-2 rounded-[2px] border px-4 py-3 text-left transition-all duration-150 active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      isSelected
                        ? "border-orange bg-[#2F302C] text-[#F5F3EE]"
                        : "border-[#3C3E39] bg-[#242522] text-[#A8AAA5] hover:border-[#6E706A] hover:text-[#F5F3EE]"
                    )}
                  >
                    <span className="font-body text-[0.8125rem] font-semibold">
                      {tab.shortLabel}
                    </span>
                    <span
                      className={cn(
                        "font-body text-[0.75rem] font-semibold tabular-nums",
                        isSelected ? "text-orange" : "text-[#6E706A]"
                      )}
                    >
                      {tab.index}
                    </span>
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
                <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange tabular-nums">
                  {activeTab.index} · VERIFIED PLANT CAPABILITY
                </span>
                <h3 className="font-heading text-[1.25rem] md:text-[1.375rem] font-semibold text-[#F5F3EE]">
                  {activeTab.title}
                </h3>
                <p className="font-body text-[0.9375rem] leading-6 text-[#C8C9C3]">
                  {activeTab.summary}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-[#3C3E39] pt-5">
                {activeTab.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border border-[#3C3E39] bg-[#242522] px-4 py-3 rounded-[2px]"
                  >
                    <dt className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#A8AAA5]">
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

        {/* Separated Materials & Surface Finishes Ledger (#materials) */}
        <div
          id="materials"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-6 border border-[#3C3E39] bg-[#2A2B28] p-6 md:p-8 rounded-[2px]"
        >
          <div className="space-y-3">
            <p className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-orange">
              Base Material Grades (Per-Product Confirmation)
            </p>
            <div className="flex flex-wrap gap-2">
              {CORE_BASE_MATERIALS.map((mat) => (
                <span
                  key={mat}
                  className="inline-flex items-center rounded-[2px] border border-[#474943] bg-[#242522] px-3 py-1.5 font-body text-[0.8125rem] text-[#F5F3EE] transition-colors duration-150 hover:border-orange/60"
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-orange">
              Heat Treatments &amp; Surface Finishes
            </p>
            <div className="flex flex-wrap gap-2">
              {[...AVAILABLE_TREATMENTS, ...AVAILABLE_FINISHES].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center rounded-[2px] border border-[#474943] bg-[#242522] px-2.5 py-1 font-body text-[0.75rem] text-[#D8D7D2] transition-colors duration-150 hover:border-orange/60 hover:text-[#F5F3EE]"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="font-body text-[0.75rem] leading-4 text-[#A8AAA5] pt-1">
              Material grade, heat treatment, and surface finish compatibility
              are confirmed per fastener family on quotation review.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
