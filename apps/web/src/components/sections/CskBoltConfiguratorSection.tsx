"use client";

import { useState } from "react";
import {
  DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
  ProductViewer,
} from "@/components/three";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  Section,
  Text,
} from "@/components/ui";
import {
  CSK_BOLT_DATASET_TITLE,
  CSK_BOLT_DIMENSIONS,
  CSK_BOLT_LENGTH_AVAILABILITY_NOTICE,
  CSK_BOLT_OMITTED_FIELDS_NOTE,
  CSK_BOLT_PLANT_ENVELOPE_NOTE,
  CSK_BOLT_SOURCE_LABEL,
  CSK_BOLT_VERIFICATION_STATUS,
  DEFAULT_CSK_BOLT_DIAMETER,
  formatCskHeadMetricMm,
  formatCskKeyEngagementMm,
  formatCskPitchMm,
  formatCskSocketMm,
  getCskBoltDimensionByDiameter,
  type CskBoltDiameterLabel,
} from "@/data/csk-bolt-dimensions";
import { cn } from "@/lib/cn";

const LENGTH_PREVIEW_PRESETS: ReadonlyArray<{
  label: string;
  ratio: number;
}> = [
  { label: "Compact", ratio: 0.15 },
  { label: "Standard", ratio: 0.5 },
  { label: "Extended", ratio: 0.9 },
];

export interface CskBoltConfiguratorSectionProps {
  id?: string;
}

export function CskBoltConfiguratorSection({
  id = "csk-bolt-configurator",
}: CskBoltConfiguratorSectionProps) {
  const [selectedDiameter, setSelectedDiameter] =
    useState<CskBoltDiameterLabel>(DEFAULT_CSK_BOLT_DIAMETER);
  const [lengthPreviewRatio, setLengthPreviewRatio] = useState<number>(
    DEFAULT_CSK_LENGTH_PREVIEW_RATIO
  );
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);

  const selectedSpec = getCskBoltDimensionByDiameter(selectedDiameter);

  return (
    <Section
      id={id}
      surface="canvas"
      spacing="lg"
      borderBottom
      className="scroll-mt-20"
    >
      <Container className="space-y-10 md:space-y-12">
        {/* Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <Eyebrow>STAGE 6.2 / INTERACTIVE DIMENSIONAL REFERENCE</Eyebrow>
            <Heading as="h1" variant="h2">
              CSK Bolt 3D Configurator &amp; Specification Reference
            </Heading>
            <Text variant="lead" tone="secondary" measure>
              Inspect conical countersunk head proportions, recessed hexagonal
              socket geometry, and thread pitch driven by{" "}
              {CSK_BOLT_DATASET_TITLE}. Select a nominal diameter to update the
              procedural 3D model and highlight its transcribed catalogue row.
            </Text>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-1.5">
            <span className="inline-flex items-center gap-2 border border-border-strong bg-surface px-2.5 py-1 font-body text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-charcoal rounded-[2px]">
              <span
                className="h-1.5 w-1.5 bg-orange shrink-0"
                aria-hidden="true"
              />
              Mapping Pending Confirmation
            </span>
            <span className="font-body text-[0.75rem] text-ink-secondary lg:text-right">
              Illustrative 3D geometry · Not certified manufacturing CAD
            </span>
          </div>
        </div>

        <HairlineDivider />

        {/* Desktop 6 / 6 Split · Mobile Stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Sticky Shared ProductViewer Engine */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 min-w-0 space-y-3">
            <ProductViewer
              productId="csk-bolts"
              configuration={{
                diameter: selectedSpec.diameter,
                dimensions: selectedSpec,
                lengthPreviewRatio,
                showAnnotations,
              }}
              onToggleAnnotations={() => setShowAnnotations((prev) => !prev)}
            />

            {/* Selected Specification Readout Strip (All 6 Page 5 Table 1 fields) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 border border-border-hairline bg-surface rounded-[2px]">
              <div className="px-3 py-2.5 border-b border-r border-border-hairline">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Nominal (d)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {selectedSpec.d} mm
                </p>
              </div>
              <div className="px-3 py-2.5 border-b sm:border-r border-border-hairline">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Pitch (P)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {formatCskPitchMm(selectedSpec.P)} mm
                </p>
              </div>
              <div className="px-3 py-2.5 border-b border-r sm:border-r-0 border-border-hairline">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Head Ø (dk, max)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {formatCskHeadMetricMm(selectedSpec.dkMax)} mm
                </p>
              </div>
              <div className="px-3 py-2.5 border-b sm:border-b-0 sm:border-r border-border-hairline">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Head (k, max)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {formatCskHeadMetricMm(selectedSpec.kMax)} mm
                </p>
              </div>
              <div className="px-3 py-2.5 border-r border-border-hairline">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Socket (s)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {formatCskSocketMm(selectedSpec.s)} mm
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="font-body text-[0.6875rem] font-medium text-ink-secondary">
                  Key Depth (t)
                </p>
                <p className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                  {formatCskKeyEngagementMm(selectedSpec.t)} mm
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Controls + Catalogue Page 5 Table 1 */}
          <div className="lg:col-span-6 min-w-0 space-y-6">
            {/* 1. Diameter Selector + Illustrative Length Preview */}
            <div className="border border-border-strong bg-surface p-5 md:p-6 rounded-[2px] space-y-6">
              {/* Diameter Selector */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    id="csk-diameter-selector-label"
                    className="font-body text-[0.8125rem] font-semibold text-charcoal"
                  >
                    Select Nominal Thread Diameter
                  </label>
                  <span className="font-body text-[0.75rem] font-medium text-ink-secondary tabular-nums">
                    Selected:{" "}
                    <strong className="text-charcoal">{selectedDiameter}</strong>
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby="csk-diameter-selector-label"
                  className="grid grid-cols-3 sm:grid-cols-5 gap-2"
                >
                  {CSK_BOLT_DIMENSIONS.map((item) => {
                    const isSelected = item.diameter === selectedDiameter;
                    return (
                      <button
                        key={item.diameter}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedDiameter(item.diameter)}
                        className={cn(
                          "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border px-3 font-body text-[0.875rem] font-semibold tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                          isSelected
                            ? "border-charcoal bg-charcoal text-ink-on-dark"
                            : "border-border-hairline bg-canvas/50 text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                        )}
                      >
                        {isSelected && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{item.diameter}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <HairlineDivider />

              {/* Illustrative Length Preview Control */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="csk-illustrative-length-slider"
                    className="font-body text-[0.8125rem] font-semibold text-charcoal"
                  >
                    Illustrative Length Preview
                  </label>
                  <span className="border border-border-hairline bg-canvas px-2 py-0.5 font-body text-[0.6875rem] font-medium text-ink-secondary rounded-[2px]">
                    Illustrative proportion · Not confirmed availability
                  </span>
                </div>

                <div className="flex min-h-[44px] items-center gap-3">
                  <input
                    id="csk-illustrative-length-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(lengthPreviewRatio * 100)}
                    onChange={(event) =>
                      setLengthPreviewRatio(Number(event.target.value) / 100)
                    }
                    aria-describedby="csk-illustrative-length-disclaimer"
                    className="h-3 w-full cursor-pointer accent-orange"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {LENGTH_PREVIEW_PRESETS.map((preset) => {
                    const isPresetActive =
                      Math.abs(lengthPreviewRatio - preset.ratio) < 0.04;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setLengthPreviewRatio(preset.ratio)}
                        className={cn(
                          "inline-flex min-h-[44px] sm:min-h-[38px] items-center px-3.5 rounded-[2px] border font-body text-[0.75rem] font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                          isPresetActive
                            ? "border-charcoal bg-surface-subtle text-charcoal"
                            : "border-border-hairline bg-surface text-ink-secondary hover:border-charcoal hover:text-charcoal"
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  id="csk-illustrative-length-disclaimer"
                  className="border-l-2 border-orange bg-canvas/70 px-3 py-2 space-y-1"
                >
                  <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                    {CSK_BOLT_PLANT_ENVELOPE_NOTE}
                  </p>
                  <p className="font-body text-[0.75rem] leading-4 font-semibold text-charcoal">
                    {CSK_BOLT_LENGTH_AVAILABILITY_NOTICE}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Specification Table (Catalogue Page 5 Table 1 — provisional CSK Bolt reference) */}
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline bg-canvas px-4 py-3">
                <div className="space-y-0.5">
                  <h2 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                    {CSK_BOLT_DATASET_TITLE}
                  </h2>
                  <p className="font-body text-[0.75rem] text-ink-secondary">
                    Source: {CSK_BOLT_SOURCE_LABEL} · Unit: mm
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {CSK_BOLT_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th
                        scope="col"
                        className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold whitespace-nowrap"
                      >
                        Thread (d)
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right whitespace-nowrap"
                      >
                        P <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right whitespace-nowrap"
                      >
                        dk, max{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right whitespace-nowrap"
                      >
                        k, max{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right whitespace-nowrap"
                      >
                        Socket s{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right whitespace-nowrap"
                      >
                        Min. key t{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {CSK_BOLT_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === selectedDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setSelectedDiameter(row.diameter)}
                          className={cn(
                            "transition-colors duration-100 cursor-pointer",
                            isSelected
                              ? "bg-orange-tint"
                              : index % 2 === 0
                                ? "bg-surface hover:bg-orange-tint/60"
                                : "bg-canvas/50 hover:bg-orange-tint/60"
                          )}
                        >
                          <th
                            scope="row"
                            className={cn(
                              "sticky left-0 z-10 px-4 py-2.5 font-body text-[0.875rem] font-semibold text-charcoal tabular-nums",
                              isSelected
                                ? "bg-orange-tint shadow-[inset_3px_0_0_#E87532]"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedDiameter(row.diameter);
                              }}
                              aria-label={`Select ${row.diameter}`}
                              className="inline-flex items-center gap-2 text-left font-semibold text-charcoal cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                            >
                              <span>{row.diameter}</span>
                              {isSelected && (
                                <span className="text-[0.6875rem] font-semibold text-orange-text">
                                  Active
                                </span>
                              )}
                            </button>
                          </th>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatCskPitchMm(row.P)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatCskHeadMetricMm(row.dkMax)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatCskHeadMetricMm(row.kMax)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatCskSocketMm(row.s)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatCskKeyEngagementMm(row.t)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 border-t border-border-hairline bg-canvas px-4 py-3">
                <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                  {CSK_BOLT_OMITTED_FIELDS_NOTE}
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-border-hairline/70">
                  <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                    Status: {CSK_BOLT_VERIFICATION_STATUS}.
                  </p>
                  <ButtonLink
                    href="/#enquiry"
                    variant="primary"
                    size="sm"
                    showArrow
                    className="shrink-0 w-fit"
                  >
                    Request Quotation ({selectedDiameter})
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
