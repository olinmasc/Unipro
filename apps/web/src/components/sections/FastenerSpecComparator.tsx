"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Eyebrow, Heading, Text } from "@/components/ui";
import { type ProductFamilyId } from "@/data/product-families";
import { cn } from "@/lib/cn";
import { addQueuedEnquiryItem } from "@/lib/enquiry-bus";
import { playConfigLatch } from "@/lib/sound";
import {
  getFamilyItem,
  lookupFamilyDimension,
} from "@/lib/unipro-knowledge";

const COMPARE_DIAMETERS = [
  "M3",
  "M4",
  "M5",
  "M6",
  "M8",
  "M10",
  "M12",
  "M14",
  "M16",
  "M20",
  "M24",
] as const;

const TABULATED_FAMILIES: readonly ProductFamilyId[] = [
  "hex-bolts",
  "allen-bolts",
  "csk-bolts",
  "button-head-screws",
  "hex-nuts",
];

/**
 * Interactive engineering specification matrix allowing buyers to compare
 * transcribed Phase 1 catalogue dimensions side-by-side by nominal diameter.
 */
export function FastenerSpecComparator() {
  const [selectedDiameter, setSelectedDiameter] =
    useState<(typeof COMPARE_DIAMETERS)[number]>("M10");
  const [justQueuedId, setJustQueuedId] = useState<string | null>(null);

  const handleQueue = (familyId: ProductFamilyId, name: string) => {
    playConfigLatch();
    addQueuedEnquiryItem({
      productId: familyId,
      productLabel: name,
      diameter: selectedDiameter,
      note: `Selected via Interactive Spec Comparator (${selectedDiameter}).`,
    });
    const key = `${familyId}-${selectedDiameter}`;
    setJustQueuedId(key);
    window.setTimeout(() => {
      setJustQueuedId((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="spec-comparator"
      aria-label="Side-by-Side Diameter Spec Comparator"
      className="scroll-mt-24 rounded-[2px] border-2 border-charcoal bg-surface p-5 md:p-7 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-border-hairline pb-5">
        <div className="space-y-2 max-w-[64ch]">
          <Eyebrow>INTERACTIVE ENGINEERING TOOL · TRANSCRIBED MATRIX</Eyebrow>
          <Heading as="h2" variant="h3">
            Side-by-Side Diameter Spec Comparator
          </Heading>
          <Text variant="body-sm" tone="secondary">
            Select a metric nominal diameter to compare verified head height,
            socket/across-flats drive, and pitch values across all five
            tabulated Phase 1 fastener families.
          </Text>
        </div>

        {/* Diameter Selector Bar */}
        <div
          role="radiogroup"
          aria-label="Select nominal diameter for side-by-side comparison"
          className="flex flex-wrap gap-1.5"
        >
          {COMPARE_DIAMETERS.map((dia) => {
            const active = dia === selectedDiameter;
            return (
              <button
                key={dia}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  playConfigLatch();
                  setSelectedDiameter(dia);
                }}
                className={cn(
                  "inline-flex min-h-[38px] min-w-[46px] items-center justify-center rounded-[2px] border px-2.5 font-mono text-[0.75rem] font-semibold tabular-nums unipro-press transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                  active
                    ? "border-charcoal bg-charcoal text-ink-on-dark"
                    : "border-border-hairline bg-canvas text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                )}
              >
                {dia}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5-Family Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {TABULATED_FAMILIES.map((familyId) => {
          const family = getFamilyItem(familyId);
          const record = lookupFamilyDimension(familyId, selectedDiameter);
          const isButtonM14 =
            familyId === "button-head-screws" && selectedDiameter === "M14";
          const queueKey = `${familyId}-${selectedDiameter}`;
          const queuedNow = justQueuedId === queueKey;

          return (
            <div
              key={familyId}
              className={cn(
                "flex flex-col justify-between rounded-[2px] border p-4 space-y-4",
                record
                  ? "border-border-strong bg-canvas/45"
                  : "border-border-hairline bg-canvas/20 opacity-80"
              )}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-[0.9375rem] font-bold text-charcoal">
                      {family.name}
                    </h3>
                    <p className="font-body text-[0.6875rem] font-semibold text-orange-text">
                      {family.catalogueLabel}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-[2px] border px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold tabular-nums",
                      record
                        ? "border-charcoal bg-charcoal text-ink-on-dark"
                        : "border-border-hairline bg-surface text-ink-muted"
                    )}
                  >
                    {selectedDiameter}
                  </span>
                </div>

                {record ? (
                  <ul className="space-y-1.5 border-t border-border-hairline pt-2.5 font-body text-[0.75rem] text-charcoal tabular-nums">
                    {record.lines.map((line) => {
                      const [label, value] = line.split(": ");
                      return (
                        <li
                          key={line}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <span className="text-ink-secondary">{label}</span>
                          <span className="font-semibold text-charcoal">
                            {value}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="border-t border-border-hairline pt-3 font-body text-[0.75rem] leading-5 text-ink-secondary">
                    {isButtonM14
                      ? "M14 is explicitly omitted in Button Head Table 2. Confirm custom feasibility via RFQ."
                      : `${selectedDiameter} is not listed in the transcribed ${family.name} source table.`}
                  </p>
                )}
              </div>

              <div className="border-t border-border-hairline pt-3 flex flex-col gap-2">
                {record ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleQueue(familyId, family.name)}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-orange bg-orange px-2.5 font-body text-[0.75rem] font-semibold text-charcoal unipro-press hover:bg-orange-hover cursor-pointer"
                    >
                      {queuedNow ? (
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>
                        {queuedNow ? "Queued for RFQ" : `Queue ${selectedDiameter} RFQ`}
                      </span>
                    </button>
                    <Link
                      href={`${family.route}?diameter=${encodeURIComponent(selectedDiameter)}`}
                      className="inline-flex min-h-[34px] w-full items-center justify-center gap-1 rounded-[2px] border border-border-strong bg-surface px-2.5 font-body text-[0.75rem] font-semibold text-charcoal hover:border-charcoal"
                    >
                      <span>Inspect 3D</span>
                      <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                    </Link>
                  </>
                ) : (
                  <Link
                    href={`/?product=${encodeURIComponent(familyId)}&diameter=${encodeURIComponent(selectedDiameter)}#enquiry`}
                    className="inline-flex min-h-[36px] w-full items-center justify-center gap-1 rounded-[2px] border border-border-strong bg-surface px-2.5 font-body text-[0.75rem] font-semibold text-charcoal hover:border-charcoal"
                  >
                    <span>Check Custom RFQ</span>
                    <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
        Values are transcribed directly from the Unipro Fasteners Phase 1
        catalogue extract. Standard mappings marked pending confirmation and
        per-diameter length schedules are verified on quotation review.
      </p>
    </section>
  );
}
