"use client";

import { useState } from "react";
import {
  CinematicProductViewer,
  HEX_BOLT_ANIMATION_PROFILE,
} from "@/components/three";
import { DEFAULT_LENGTH_PREVIEW_RATIO } from "@/components/three/hexBoltGeometry";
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
  DEFAULT_HEX_BOLT_DIAMETER,
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
  HEX_BOLT_DATASET_TITLE,
  HEX_BOLT_DIMENSIONS,
  HEX_BOLT_SOURCE_LABEL,
  HEX_BOLT_VERIFICATION_STATUS,
  LENGTH_AVAILABILITY_NOTICE,
  OVERALL_PLANT_ENVELOPE_NOTE,
  type HexBoltDiameterLabel,
} from "@/data/hex-bolt-dimensions";
import { cn } from "@/lib/cn";

export interface HexBoltCinematicSectionProps {
  id?: string;
}

export function HexBoltCinematicSection({
  id = "hex-bolt-cinematic-showcase",
}: HexBoltCinematicSectionProps) {
  const [selectedDiameter, setSelectedDiameter] =
    useState<HexBoltDiameterLabel>(DEFAULT_HEX_BOLT_DIAMETER);
  const [lengthPreviewRatio, setLengthPreviewRatio] = useState<number>(
    DEFAULT_LENGTH_PREVIEW_RATIO
  );
  const [showAnnotations, setShowAnnotations] = useState<boolean>(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const selectedSpec = getHexBoltDimensionByDiameter(selectedDiameter);

  const partDimensionsMap: Record<string, string> = {
    head: `k = ${formatHeadHeightMm(selectedSpec.k)} mm · s = ${formatAcrossFlatsMm(selectedSpec.s)} mm`,
    shank: `d = ${selectedSpec.d} mm · Length illustrative`,
    thread: `d = ${selectedSpec.d} mm · P = ${formatPitchMm(selectedSpec.P)} mm`,
    tip: "Lead-in chamfer · Illustrative geometry",
  };

  return (
    <Section
      id={id}
      surface="canvas"
      spacing="lg"
      borderBottom
      className="scroll-mt-20"
    >
      <Container className="space-y-10 md:space-y-12">
        {/* Editorial Header (Unipro Off-White Brand Frame) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <Eyebrow>CINEMATIC 3D PROTOTYPE / HEX BOLTS</Eyebrow>
            <Heading as="h1" variant="h2">
              Hex Bolt Cinematic Exploded-View &amp; Macro Inspection
            </Heading>
            <Text variant="lead" tone="secondary" measure>
              Inspect the anatomical geometry of a single-piece Hex Bolt in a
              dedicated dark studio stage. Use{" "}
              <strong className="font-semibold text-charcoal">Explode</strong>,{" "}
              <strong className="font-semibold text-charcoal">Assemble</strong>,
              or <strong className="font-semibold text-charcoal">Play</strong>{" "}
              to preview staggered coaxial separation and macro detail sweeps,
              or drag freely at any moment.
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
              Illustrative sectional breakdown · Not certified CAD
            </span>
          </div>
        </div>

        <HairlineDivider />

        {/* Main Cinematic Stage + Right-Rail Verified Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Dedicated Dark Obsidian Cinematic Stage */}
          <div className="lg:col-span-8 min-w-0 space-y-4">
            <CinematicProductViewer
              productId="hex-bolts"
              configuration={{
                diameter: selectedSpec.diameter,
                dimensions: selectedSpec,
                lengthPreviewRatio,
                showAnnotations,
              }}
              onToggleAnnotations={() => setShowAnnotations((prev) => !prev)}
              onSelectPart={setSelectedPartId}
            />

            {/* Four Anatomical Zone Engineering Ledger */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {HEX_BOLT_ANIMATION_PROFILE.parts.map((part, index) => {
                const isFocused = selectedPartId === part.id;
                return (
                  <div
                    key={part.id}
                    className={cn(
                      "border rounded-[2px] bg-surface px-3.5 py-3 space-y-1.5 transition-colors duration-150",
                      isFocused
                        ? "border-orange shadow-[inset_0_2px_0_#E87532]"
                        : "border-border-hairline"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary tabular-nums">
                        0{index + 1} / ZONE
                      </span>
                      {isFocused && (
                        <span className="font-body text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                          Focused
                        </span>
                      )}
                    </div>
                    <h2 className="font-heading text-[0.875rem] font-semibold text-charcoal">
                      {part.label}
                    </h2>
                    <p className="font-body text-[0.75rem] font-medium text-charcoal tabular-nums">
                      {partDimensionsMap[part.id]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 4 Columns: Verified Table 1 Diameter Selector & Verification Ledger */}
          <div className="lg:col-span-4 min-w-0 space-y-6">
            <div className="border border-border-strong bg-surface p-5 rounded-[2px] space-y-5">
              {/* Verified M3-M16 Diameter Selector */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    id="cinematic-hex-diameter-label"
                    className="font-body text-[0.8125rem] font-semibold text-charcoal"
                  >
                    Nominal Diameter (Table 1)
                  </label>
                  <span className="font-body text-[0.75rem] font-semibold text-charcoal tabular-nums">
                    {selectedDiameter}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby="cinematic-hex-diameter-label"
                  className="grid grid-cols-3 gap-2"
                >
                  {HEX_BOLT_DIMENSIONS.map((item) => {
                    const isSelected = item.diameter === selectedDiameter;
                    return (
                      <button
                        key={item.diameter}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedDiameter(item.diameter)}
                        className={cn(
                          "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border px-2 font-body text-[0.875rem] font-semibold tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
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

              {/* Verified Dimensions Readout */}
              <div className="space-y-2.5">
                <p className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                  Transcribed Catalogue Values ({selectedDiameter})
                </p>
                <dl className="grid grid-cols-2 gap-2">
                  <div className="border border-border-hairline bg-canvas/60 px-3 py-2 rounded-[2px]">
                    <dt className="font-body text-[0.6875rem] text-ink-secondary">
                      Nominal (d)
                    </dt>
                    <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                      {selectedSpec.d} mm
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/60 px-3 py-2 rounded-[2px]">
                    <dt className="font-body text-[0.6875rem] text-ink-secondary">
                      Pitch (P)
                    </dt>
                    <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                      {formatPitchMm(selectedSpec.P)} mm
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/60 px-3 py-2 rounded-[2px]">
                    <dt className="font-body text-[0.6875rem] text-ink-secondary">
                      Head Height (k)
                    </dt>
                    <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                      {formatHeadHeightMm(selectedSpec.k)} mm
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/60 px-3 py-2 rounded-[2px]">
                    <dt className="font-body text-[0.6875rem] text-ink-secondary">
                      Across Flats (s)
                    </dt>
                    <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                      {formatAcrossFlatsMm(selectedSpec.s)} mm
                    </dd>
                  </div>
                </dl>
              </div>

              <HairlineDivider />

              {/* Illustrative Length Preview */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cinematic-length-slider"
                    className="font-body text-[0.8125rem] font-semibold text-charcoal"
                  >
                    Illustrative Length Preview
                  </label>
                  <span className="font-body text-[0.6875rem] text-ink-secondary">
                    Unconfirmed proportion
                  </span>
                </div>
                <input
                  id="cinematic-length-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(lengthPreviewRatio * 100)}
                  onChange={(event) =>
                    setLengthPreviewRatio(Number(event.target.value) / 100)
                  }
                  className="h-3 w-full cursor-pointer accent-orange"
                />
                <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                  {OVERALL_PLANT_ENVELOPE_NOTE}
                </p>
              </div>
            </div>

            {/* Source Verification & CTA Card */}
            <div className="border border-border-hairline bg-surface p-5 rounded-[2px] space-y-3">
              <p className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                {HEX_BOLT_DATASET_TITLE}
              </p>
              <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                <strong className="font-semibold text-charcoal">Source:</strong>{" "}
                {HEX_BOLT_SOURCE_LABEL}. Status: {HEX_BOLT_VERIFICATION_STATUS}.{" "}
                {LENGTH_AVAILABILITY_NOTICE}
              </p>
              <ButtonLink
                href="/#enquiry"
                variant="primary"
                size="sm"
                showArrow
                className="w-full justify-center"
              >
                Request Quotation ({selectedDiameter})
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
