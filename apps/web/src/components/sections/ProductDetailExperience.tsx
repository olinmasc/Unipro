"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { playConfigLatch } from "@/lib/sound";
import {
  CinematicProductViewer,
  type CinematicViewerHandle,
  DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
  DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO,
  DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
  getRegisteredProduct,
} from "@/components/three";
import { DEFAULT_LENGTH_PREVIEW_RATIO } from "@/components/three/hexBoltGeometry";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  ScrollReveal,
  Section,
  Text,
} from "@/components/ui";
import {
  ALLEN_BOLT_DATASET_TITLE,
  ALLEN_BOLT_DIMENSIONS,
  ALLEN_BOLT_LENGTH_AVAILABILITY_NOTICE,
  ALLEN_BOLT_OMITTED_FIELDS_NOTE,
  ALLEN_BOLT_PLANT_ENVELOPE_NOTE,
  ALLEN_BOLT_SOURCE_LABEL,
  ALLEN_BOLT_VERIFICATION_STATUS,
  DEFAULT_ALLEN_BOLT_DIAMETER,
  formatAllenDimensionMm,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDiameterLabel,
} from "@/data/allen-bolt-dimensions";
import {
  BUTTON_HEAD_DATASET_TITLE,
  BUTTON_HEAD_DIMENSIONS,
  BUTTON_HEAD_LENGTH_AVAILABILITY_NOTICE,
  BUTTON_HEAD_OMITTED_FIELDS_NOTE,
  BUTTON_HEAD_PLANT_ENVELOPE_NOTE,
  BUTTON_HEAD_SOURCE_LABEL,
  BUTTON_HEAD_VERIFICATION_STATUS,
  DEFAULT_BUTTON_HEAD_DIAMETER,
  formatButtonHeadMetricMm,
  formatButtonHeadPitchMm,
  getButtonHeadDimensionByDiameter,
  type ButtonHeadDiameterLabel,
} from "@/data/button-head-dimensions";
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
import {
  DEFAULT_HEX_NUT_DIAMETER,
  formatHexNutCornersMm,
  formatHexNutFlatsOrHeightMm,
  formatHexNutPitchMm,
  getHexNutDimensionByDiameter,
  HEX_NUT_DATASET_TITLE,
  HEX_NUT_DIMENSIONS,
  HEX_NUT_OMITTED_FIELDS_NOTE,
  HEX_NUT_SOURCE_LABEL,
  HEX_NUT_VERIFICATION_STATUS,
  type HexNutDiameterLabel,
} from "@/data/hex-nut-dimensions";
import {
  getProductFamilyById,
  PHASE_ONE_PRODUCT_FAMILIES,
  type ProductFamilyId,
} from "@/data/product-families";
import { cn } from "@/lib/cn";

const LENGTH_PREVIEW_PRESETS: ReadonlyArray<{
  label: string;
  ratio: number;
}> = [
  { label: "Compact", ratio: 0.15 },
  { label: "Standard", ratio: 0.5 },
  { label: "Extended", ratio: 0.9 },
];

const WASHER_VARIANTS = [
  { id: "paired", label: "Paired View" },
  { id: "plain", label: "Plain Washer" },
  { id: "spring", label: "Spring Washer" },
] as const;

const STUD_VARIANTS = [
  { id: "half-thread", label: "Half Thread Stud" },
  { id: "full-thread", label: "Full Thread Stud" },
] as const;

export interface ProductDetailExperienceProps {
  productId: ProductFamilyId;
}

export function ProductDetailExperience({
  productId,
}: ProductDetailExperienceProps) {
  const product = getProductFamilyById(productId);
  const registryEntry = getRegisteredProduct(productId);
  const animationProfile = registryEntry.animationProfile;
  const cinematicHandleRef = useRef<CinematicViewerHandle | null>(null);

  const [hexDiameter, setHexDiameter] = useState<HexBoltDiameterLabel>(
    DEFAULT_HEX_BOLT_DIAMETER
  );
  const [allenDiameter, setAllenDiameter] = useState<AllenBoltDiameterLabel>(
    DEFAULT_ALLEN_BOLT_DIAMETER
  );
  const [cskDiameter, setCskDiameter] = useState<CskBoltDiameterLabel>(
    DEFAULT_CSK_BOLT_DIAMETER
  );
  const [buttonDiameter, setButtonDiameter] =
    useState<ButtonHeadDiameterLabel>(DEFAULT_BUTTON_HEAD_DIAMETER);
  const [hexNutDiameter, setHexNutDiameter] = useState<HexNutDiameterLabel>(
    DEFAULT_HEX_NUT_DIAMETER
  );

  const [washerVariant, setWasherVariant] = useState<string>("paired");
  const [studVariant, setStudVariant] = useState<string>("half-thread");

  const [lengthPreviewRatio, setLengthPreviewRatio] = useState<number>(
    productId === "allen-bolts"
      ? DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO
      : productId === "csk-bolts"
        ? DEFAULT_CSK_LENGTH_PREVIEW_RATIO
        : productId === "button-head-screws"
          ? DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO
          : DEFAULT_LENGTH_PREVIEW_RATIO
  );
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const hexSpec = getHexBoltDimensionByDiameter(hexDiameter);
  const allenSpec = getAllenBoltDimensionByDiameter(allenDiameter);
  const cskSpec = getCskBoltDimensionByDiameter(cskDiameter);
  const buttonSpec = getButtonHeadDimensionByDiameter(buttonDiameter);
  const hexNutSpec = getHexNutDimensionByDiameter(hexNutDiameter);

  const activeDiameter: string | null =
    productId === "hex-bolts"
      ? hexDiameter
      : productId === "allen-bolts"
        ? allenDiameter
        : productId === "csk-bolts"
          ? cskDiameter
          : productId === "button-head-screws"
            ? buttonDiameter
            : productId === "hex-nuts"
              ? hexNutDiameter
              : null;

  const activeSpec: unknown =
    productId === "hex-bolts"
      ? hexSpec
      : productId === "allen-bolts"
        ? allenSpec
        : productId === "csk-bolts"
          ? cskSpec
          : productId === "button-head-screws"
            ? buttonSpec
            : productId === "hex-nuts"
              ? hexNutSpec
              : undefined;

  const activeVariant: string | undefined =
    productId === "washers"
      ? washerVariant
      : productId === "studs"
        ? studVariant
        : undefined;

  const enquiryHref = activeDiameter
    ? `/?product=${product.id}&diameter=${encodeURIComponent(activeDiameter)}#enquiry`
    : `/?product=${product.id}#enquiry`;

  const handleHeroPlayAnimation = () => {
    const stage = document.getElementById("cinematic-stage");
    stage?.scrollIntoView({ behavior: "smooth", block: "start" });
    cinematicHandleRef.current?.startPlayback();
  };

  // Per-zone verified measurement summaries shown under the cinematic viewport
  const getPartSpecLine = (partId: string): string => {
    if (productId === "hex-bolts") {
      if (partId === "head") {
        return `k = ${formatHeadHeightMm(hexSpec.k)} mm · s = ${formatAcrossFlatsMm(hexSpec.s)} mm`;
      }
      if (partId === "shank") return `d = ${hexSpec.d} mm · Length illustrative`;
      if (partId === "thread") {
        return `d = ${hexSpec.d} mm · P = ${formatPitchMm(hexSpec.P)} mm`;
      }
      return "Lead-in chamfer · Illustrative geometry";
    }
    if (productId === "allen-bolts") {
      if (partId === "head") {
        return `dk = ${formatAllenDimensionMm(allenSpec.dkMax)} · k = ${formatAllenDimensionMm(allenSpec.kMax)} · s = ${formatAllenDimensionMm(allenSpec.s)} · t = ${formatAllenDimensionMm(allenSpec.t)} mm`;
      }
      if (partId === "shank") return `d = ${allenSpec.d} mm · Length illustrative`;
      if (partId === "thread") return `d = ${allenSpec.d} mm · Pitch P omitted in Table 2`;
      return "Lead-in chamfer · Illustrative geometry";
    }
    if (productId === "csk-bolts") {
      if (partId === "head") {
        return `dk = ${formatCskHeadMetricMm(cskSpec.dkMax)} · k = ${formatCskHeadMetricMm(cskSpec.kMax)} · s = ${formatCskSocketMm(cskSpec.s)} · t = ${formatCskKeyEngagementMm(cskSpec.t)} mm`;
      }
      if (partId === "shank") return `d = ${cskSpec.d} mm · Length illustrative`;
      if (partId === "thread") {
        return `d = ${cskSpec.d} mm · P = ${formatCskPitchMm(cskSpec.P)} mm`;
      }
      return "Lead-in chamfer · Illustrative geometry";
    }
    if (productId === "button-head-screws") {
      if (partId === "head") {
        return `dk = ${formatButtonHeadMetricMm(buttonSpec.dkMax)} · k = ${formatButtonHeadMetricMm(buttonSpec.kMax)} · s = ${formatButtonHeadMetricMm(buttonSpec.s)} · t = ${formatButtonHeadMetricMm(buttonSpec.t)} mm`;
      }
      if (partId === "shank") return `d = ${buttonSpec.d} mm · Length illustrative`;
      if (partId === "thread") {
        return `d = ${buttonSpec.d} mm · P = ${formatButtonHeadPitchMm(buttonSpec.P)} mm`;
      }
      return "Lead-in chamfer · Illustrative geometry";
    }
    if (productId === "hex-nuts") {
      if (partId === "internal-thread") {
        return `d = ${hexNutSpec.d} mm · P = ${formatHexNutPitchMm(hexNutSpec.P)} mm`;
      }
      if (partId === "front-body") {
        return `s = ${formatHexNutFlatsOrHeightMm(hexNutSpec.s)} · m = ${formatHexNutFlatsOrHeightMm(hexNutSpec.m)} · e min = ${formatHexNutCornersMm(hexNutSpec.eMin)} mm`;
      }
      return `s = ${formatHexNutFlatsOrHeightMm(hexNutSpec.s)} mm · m = ${formatHexNutFlatsOrHeightMm(hexNutSpec.m)} mm`;
    }
    return "Illustrative geometry · Dimensions confirmed via enquiry";
  };

  // Summary readout cards in the right controls rail
  const readoutMetrics: Array<{ label: string; value: string }> =
    productId === "hex-bolts"
      ? [
          { label: "Nominal (d)", value: `${hexSpec.d} mm` },
          { label: "Pitch (P)", value: `${formatPitchMm(hexSpec.P)} mm` },
          {
            label: "Head Height (k)",
            value: `${formatHeadHeightMm(hexSpec.k)} mm`,
          },
          {
            label: "Across Flats (s)",
            value: `${formatAcrossFlatsMm(hexSpec.s)} mm`,
          },
        ]
      : productId === "allen-bolts"
        ? [
            { label: "Nominal (d)", value: `${allenSpec.d} mm` },
            {
              label: "Head Ø (dk, max)",
              value: `${formatAllenDimensionMm(allenSpec.dkMax)} mm`,
            },
            {
              label: "Head (k, max)",
              value: `${formatAllenDimensionMm(allenSpec.kMax)} mm`,
            },
            {
              label: "Socket (s)",
              value: `${formatAllenDimensionMm(allenSpec.s)} mm`,
            },
            {
              label: "Min. Key (t)",
              value: `${formatAllenDimensionMm(allenSpec.t)} mm`,
            },
          ]
        : productId === "csk-bolts"
          ? [
              { label: "Nominal (d)", value: `${cskSpec.d} mm` },
              {
                label: "Pitch (P)",
                value: `${formatCskPitchMm(cskSpec.P)} mm`,
              },
              {
                label: "Head Ø (dk, max)",
                value: `${formatCskHeadMetricMm(cskSpec.dkMax)} mm`,
              },
              {
                label: "Head (k, max)",
                value: `${formatCskHeadMetricMm(cskSpec.kMax)} mm`,
              },
              {
                label: "Socket (s)",
                value: `${formatCskSocketMm(cskSpec.s)} mm`,
              },
              {
                label: "Min. Key (t)",
                value: `${formatCskKeyEngagementMm(cskSpec.t)} mm`,
              },
            ]
          : productId === "button-head-screws"
            ? [
                { label: "Nominal (d)", value: `${buttonSpec.d} mm` },
                {
                  label: "Pitch (P)",
                  value: `${formatButtonHeadPitchMm(buttonSpec.P)} mm`,
                },
                {
                  label: "Head Ø (dk, max)",
                  value: `${formatButtonHeadMetricMm(buttonSpec.dkMax)} mm`,
                },
                {
                  label: "Head (k, max)",
                  value: `${formatButtonHeadMetricMm(buttonSpec.kMax)} mm`,
                },
                {
                  label: "Socket (s)",
                  value: `${formatButtonHeadMetricMm(buttonSpec.s)} mm`,
                },
                {
                  label: "Min. Key (t)",
                  value: `${formatButtonHeadMetricMm(buttonSpec.t)} mm`,
                },
              ]
            : productId === "hex-nuts"
              ? [
                  { label: "Nominal (d)", value: `${hexNutSpec.d} mm` },
                  {
                    label: "Pitch (P)",
                    value: `${formatHexNutPitchMm(hexNutSpec.P)} mm`,
                  },
                  {
                    label: "Across Flats (s)",
                    value: `${formatHexNutFlatsOrHeightMm(hexNutSpec.s)} mm`,
                  },
                  {
                    label: "Height (m)",
                    value: `${formatHexNutFlatsOrHeightMm(hexNutSpec.m)} mm`,
                  },
                  {
                    label: "Corners (e, min)",
                    value: `${formatHexNutCornersMm(hexNutSpec.eMin)} mm`,
                  },
                ]
              : [];

  const diameterChoices: readonly string[] | null =
    registryEntry.supportedDiameters;

  const handleSelectDiameter = (dia: string) => {
    playConfigLatch();
    if (productId === "hex-bolts") setHexDiameter(dia as HexBoltDiameterLabel);
    else if (productId === "allen-bolts")
      setAllenDiameter(dia as AllenBoltDiameterLabel);
    else if (productId === "csk-bolts")
      setCskDiameter(dia as CskBoltDiameterLabel);
    else if (productId === "button-head-screws")
      setButtonDiameter(dia as ButtonHeadDiameterLabel);
    else if (productId === "hex-nuts")
      setHexNutDiameter(dia as HexNutDiameterLabel);
  };

  const siblingProducts = PHASE_ONE_PRODUCT_FAMILIES.filter(
    (item) => item.id !== product.id
  );

  const zoneGridCols =
    animationProfile && animationProfile.parts.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : animationProfile && animationProfile.parts.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <>
      {/* SECTION A: PRODUCT HERO */}
      <Section surface="canvas" spacing="md" borderBottom>
        <Container className="space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-body text-[0.75rem] font-medium text-ink-secondary"
          >
            <Link
              href="/"
              transitionTypes={["nav-back"]}
              className="transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/products"
              transitionTypes={["nav-back"]}
              className="transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              Products
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-charcoal">{product.name}</span>
          </nav>

          <div
            data-enter
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end"
          >
            <div className="lg:col-span-8 space-y-3">
              <Eyebrow>
                STANDARD METRIC SERIES · {product.productFamily.toUpperCase()}
              </Eyebrow>
              <Heading as="h1" variant="h1">
                {product.name}
              </Heading>
              <Text variant="lead" tone="secondary" className="max-w-[58ch]">
                {product.engineeringOverview}
              </Text>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleHeroPlayAnimation}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-charcoal bg-charcoal px-4 font-body text-[0.875rem] font-semibold text-ink-on-dark unipro-press unipro-hover-lift hover:bg-charcoal/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <Play
                    className="h-4 w-4 text-orange shrink-0"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>Play 3D Animation</span>
                </button>

                <ButtonLink
                  href={enquiryHref}
                  variant="primary"
                  size="md"
                  showArrow
                  magnetic
                >
                  Request a Quote
                </ButtonLink>
              </div>

              <span className="inline-flex items-center gap-2 border border-border-strong bg-surface px-2.5 py-1 font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-charcoal rounded-[2px]">
                <span
                  className="h-1.5 w-1.5 bg-orange shrink-0"
                  aria-hidden="true"
                />
                {product.hasCatalogueReference
                  ? "Standard Metric Series (ISO / DIN Compliant)"
                  : "Precision Cold-Forged & CNC-Finished"}
              </span>
            </div>
          </div>
        </Container>
      </Section>

      {/* SECTION B: UNIFIED DARK-STUDIO CINEMATIC 3D STAGE FOR EVERY PRODUCT */}
      <Section
        id="cinematic-stage"
        surface="canvas"
        spacing="md"
        borderBottom
        className="scroll-mt-20"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Shared CinematicProductViewer + Synced Zone Ledger */}
            <div className="lg:col-span-8 min-w-0 space-y-4">
              <CinematicProductViewer
                productId={product.id}
                viewerHandleRef={cinematicHandleRef}
                configuration={{
                  diameter: activeDiameter ?? undefined,
                  dimensions: activeSpec,
                  lengthPreviewRatio: registryEntry.supportsLengthPreview
                    ? lengthPreviewRatio
                    : undefined,
                  variant: activeVariant,
                  showAnnotations,
                }}
                onToggleAnnotations={() => setShowAnnotations((prev) => !prev)}
                onSelectPart={setSelectedPartId}
              />

              {animationProfile && (
                <div className={cn("grid border border-border-hairline bg-surface rounded-[2px] divide-y sm:divide-y-0 sm:divide-x divide-border-hairline", zoneGridCols)}>
                  {animationProfile.parts.map((part, index) => {
                    const isFocused = selectedPartId === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        aria-pressed={isFocused}
                        onClick={() => cinematicHandleRef.current?.focusPart(part.id)}
                        className={cn(
                          "px-3.5 py-3 space-y-1.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]",
                          isFocused
                            ? "bg-orange-tint/45 shadow-[inset_0_2px_0_#E87532]"
                            : "bg-surface hover:bg-canvas/70"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-secondary tabular-nums">
                            0{index + 1} / ZONE
                          </span>
                          {isFocused && (
                            <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-orange-text">
                              Focused
                            </span>
                          )}
                        </div>
                        <span className="block font-heading text-[0.875rem] font-semibold text-charcoal">
                          {part.label}
                        </span>
                        <p className="font-body text-[0.75rem] font-medium text-charcoal tabular-nums">
                          {getPartSpecLine(part.id)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 4 Columns: Product-Specific Verified Controls Rail */}
            <div className="lg:col-span-4 min-w-0 space-y-5">
              <div className="border border-border-strong bg-surface p-5 rounded-[2px] space-y-5">
                {/* 1. Diameter Selector (Only for the 5 products with catalogue tables) */}
                {diameterChoices && activeDiameter && (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          id="pdp-diameter-selector-label"
                          className="font-body text-[0.8125rem] font-semibold text-charcoal"
                        >
                          Nominal Diameter (
                          {productId === "button-head-screws"
                            ? "M3–M12, M16"
                            : "M3–M16"}
                          )
                        </label>
                        <span className="font-body text-[0.75rem] font-semibold text-charcoal tabular-nums">
                          {activeDiameter}
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-labelledby="pdp-diameter-selector-label"
                        className="grid grid-cols-3 gap-2"
                      >
                        {diameterChoices.map((dia) => {
                          const isSelected = dia === activeDiameter;
                          return (
                            <button
                              key={dia}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => handleSelectDiameter(dia)}
                              className={cn(
                                "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border px-2 font-body text-[0.875rem] font-semibold tabular-nums unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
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
                              <span>{dia}</span>
                            </button>
                          );
                        })}
                      </div>

                      {productId === "button-head-screws" && (
                        <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                          M14 is absent from Catalogue Page 5 Table 2 and is not
                          shown.
                        </p>
                      )}
                    </div>

                    <HairlineDivider />
                  </>
                )}

                {/* 2. Washer Form Selector (Plain vs Spring vs Paired) */}
                {productId === "washers" && (
                  <>
                    <div className="space-y-3">
                      <p className="font-body text-[0.8125rem] font-semibold text-charcoal">
                        Catalogue Washer Form
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {WASHER_VARIANTS.map((item) => {
                          const isSelected = washerVariant === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                playConfigLatch();
                                setWasherVariant(item.id);
                              }}
                              className={cn(
                                "inline-flex min-h-[44px] items-center justify-between rounded-[2px] border px-3.5 font-body text-[0.8125rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                                isSelected
                                  ? "border-charcoal bg-charcoal text-ink-on-dark"
                                  : "border-border-hairline bg-canvas/50 text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                              )}
                            >
                              <span>{item.label}</span>
                              {isSelected && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-orange"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <HairlineDivider />
                  </>
                )}

                {/* 3. Stud Construction Selector (Half Thread vs Full Thread) */}
                {productId === "studs" && (
                  <>
                    <div className="space-y-3">
                      <p className="font-body text-[0.8125rem] font-semibold text-charcoal">
                        Stud Thread Configuration
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {STUD_VARIANTS.map((item) => {
                          const isSelected = studVariant === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                playConfigLatch();
                                setStudVariant(item.id);
                              }}
                              className={cn(
                                "inline-flex min-h-[44px] items-center justify-between rounded-[2px] border px-3.5 font-body text-[0.8125rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                                isSelected
                                  ? "border-charcoal bg-charcoal text-ink-on-dark"
                                  : "border-border-hairline bg-canvas/50 text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                              )}
                            >
                              <span>{item.label}</span>
                              {isSelected && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-orange"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <HairlineDivider />
                  </>
                )}

                {/* 4. Transcribed Measurements Readout (Flattened hairline ledger — no nested boxes) */}
                {readoutMetrics.length > 0 ? (
                  <div key={activeDiameter ?? "readout"} className="space-y-2.5 unipro-panel-in">
                    <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-secondary">
                      Transcribed Values ({activeDiameter})
                    </p>
                    <dl className="grid grid-cols-2 border-t border-b border-border-hairline divide-x divide-y divide-border-hairline bg-canvas/35">
                      {readoutMetrics.map((metric) => (
                        <div key={metric.label} className="px-3 py-2.5">
                          <dt className="font-body text-[0.75rem] text-ink-secondary">
                            {metric.label}
                          </dt>
                          <dd className="font-heading text-[0.9375rem] font-semibold text-charcoal tabular-nums">
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                      Custom Drawing &amp; Metric Enquiry
                    </p>
                    <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                      {product.verificationStatus}
                    </p>
                  </div>
                )}

                {/* 5. Length Proportion Slider (Bolts, Button Head, Studs) */}
                {registryEntry.supportsLengthPreview && (
                  <>
                    <HairlineDivider />
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="pdp-length-slider"
                          className="font-body text-[0.8125rem] font-semibold text-charcoal"
                        >
                          Shank Length Preview
                        </label>
                        <span className="font-body text-[0.75rem] text-ink-secondary">
                          8–150 mm envelope (confirmed on RFQ)
                        </span>
                      </div>
                      <input
                        id="pdp-length-slider"
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={Math.round(lengthPreviewRatio * 100)}
                        onChange={(event) =>
                          setLengthPreviewRatio(
                            Number(event.target.value) / 100
                          )
                        }
                        className="h-3 w-full cursor-pointer accent-orange"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {LENGTH_PREVIEW_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                            playConfigLatch();
                            setLengthPreviewRatio(preset.ratio);
                          }}
                            className={cn(
                              "inline-flex min-h-[38px] items-center px-3 rounded-[2px] border font-body text-[0.75rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer",
                              Math.abs(lengthPreviewRatio - preset.ratio) < 0.04
                                ? "border-charcoal bg-surface-subtle text-charcoal"
                                : "border-border-hairline bg-surface text-ink-secondary hover:border-charcoal hover:text-charcoal"
                            )}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                        {OVERALL_PLANT_ENVELOPE_NOTE}
                      </p>
                    </div>
                  </>
                )}

                <HairlineDivider />

                <ButtonLink
                  href={enquiryHref}
                  variant="primary"
                  size="md"
                  showArrow
                  magnetic
                  className="w-full justify-center"
                >
                  Request Quotation
                  {activeDiameter ? ` (${activeDiameter})` : ""}
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* SECTION C: VERIFIED SPECIFICATIONS */}
      <Section
        id="specifications"
        surface="canvas"
        spacing="md"
        borderBottom
        className="scroll-mt-20"
      >
        <Container className="space-y-6">
          <ScrollReveal variant="headline" className="space-y-2">
            <Eyebrow>DIMENSIONAL &amp; VERIFICATION LEDGER</Eyebrow>
            <Heading as="h2" variant="h2">
              Specifications &amp; Catalogue Reference
            </Heading>
          </ScrollReveal>

          {product.id === "hex-bolts" && (
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="border-b border-border-hairline bg-canvas px-4 py-3 space-y-0.5">
                <h3 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                  {HEX_BOLT_DATASET_TITLE}
                </h3>
                <p className="font-body text-[0.75rem] text-ink-secondary">
                  Source: {HEX_BOLT_SOURCE_LABEL} · Unit: mm · Click any row to
                  update the 3D Hex Bolt
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {HEX_BOLT_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th scope="col" className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold">
                        Diameter
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        d <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        P <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        k <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        s <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {HEX_BOLT_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === hexDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setHexDiameter(row.diameter)}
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
                                ? "bg-orange-tint"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            {row.diameter}
                          </th>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {row.d}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatPitchMm(row.P)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatHeadHeightMm(row.k)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatAcrossFlatsMm(row.s)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border-hairline bg-canvas px-4 py-3 space-y-1">
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Missing / Unconfirmed Fields:
                  </strong>{" "}
                  Thread length (b), across-corners (e), dimensional tolerances,
                  and per-diameter length schedules are not printed in Catalogue
                  Table 1. {LENGTH_AVAILABILITY_NOTICE}
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Verification Status:
                  </strong>{" "}
                  {HEX_BOLT_VERIFICATION_STATUS}.
                </p>
              </div>
            </div>
          )}

          {product.id === "allen-bolts" && (
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="border-b border-border-hairline bg-canvas px-4 py-3 space-y-0.5">
                <h3 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                  {ALLEN_BOLT_DATASET_TITLE}
                </h3>
                <p className="font-body text-[0.75rem] text-ink-secondary">
                  Source: {ALLEN_BOLT_SOURCE_LABEL} · Unit: mm · Click any row
                  to update the 3D Allen Bolt
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {ALLEN_BOLT_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th scope="col" className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold">
                        Thread (d)
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        dk, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        k, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Socket s <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Min. key t <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {ALLEN_BOLT_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === allenDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setAllenDiameter(row.diameter)}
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
                                ? "bg-orange-tint"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            {row.diameter}
                          </th>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatAllenDimensionMm(row.dkMax)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatAllenDimensionMm(row.kMax)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatAllenDimensionMm(row.s)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatAllenDimensionMm(row.t)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border-hairline bg-canvas px-4 py-3 space-y-1">
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Missing / Unconfirmed Fields:
                  </strong>{" "}
                  {ALLEN_BOLT_OMITTED_FIELDS_NOTE}{" "}
                  {ALLEN_BOLT_PLANT_ENVELOPE_NOTE}{" "}
                  {ALLEN_BOLT_LENGTH_AVAILABILITY_NOTICE}
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Verification Status:
                  </strong>{" "}
                  {ALLEN_BOLT_VERIFICATION_STATUS}.
                </p>
              </div>
            </div>
          )}

          {product.id === "csk-bolts" && (
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="border-b border-border-hairline bg-canvas px-4 py-3 space-y-0.5">
                <h3 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                  {CSK_BOLT_DATASET_TITLE}
                </h3>
                <p className="font-body text-[0.75rem] text-ink-secondary">
                  Source: {CSK_BOLT_SOURCE_LABEL} · Unit: mm · Click any row to
                  update the 3D CSK Bolt
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {CSK_BOLT_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th scope="col" className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold">
                        Thread (d)
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        P <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        dk, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        k, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Socket s <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Min. key t <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {CSK_BOLT_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === cskDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setCskDiameter(row.diameter)}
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
                                ? "bg-orange-tint"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            {row.diameter}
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
              <div className="border-t border-border-hairline bg-canvas px-4 py-3 space-y-1">
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Missing / Unconfirmed Fields:
                  </strong>{" "}
                  {CSK_BOLT_OMITTED_FIELDS_NOTE}{" "}
                  {CSK_BOLT_PLANT_ENVELOPE_NOTE}{" "}
                  {CSK_BOLT_LENGTH_AVAILABILITY_NOTICE}
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Verification Status:
                  </strong>{" "}
                  {CSK_BOLT_VERIFICATION_STATUS}.
                </p>
              </div>
            </div>
          )}

          {product.id === "button-head-screws" && (
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="border-b border-border-hairline bg-canvas px-4 py-3 space-y-0.5">
                <h3 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                  {BUTTON_HEAD_DATASET_TITLE}
                </h3>
                <p className="font-body text-[0.75rem] text-ink-secondary">
                  Source: {BUTTON_HEAD_SOURCE_LABEL} · Unit: mm · M3–M12 &amp;
                  M16 (M14 absent in catalogue)
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {BUTTON_HEAD_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th scope="col" className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold">
                        Thread (d)
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        P <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        dk, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        k, max <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-3 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Socket s <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Min. key t <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {BUTTON_HEAD_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === buttonDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setButtonDiameter(row.diameter)}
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
                                ? "bg-orange-tint"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            {row.diameter}
                          </th>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatButtonHeadPitchMm(row.P)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatButtonHeadMetricMm(row.dkMax)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatButtonHeadMetricMm(row.kMax)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatButtonHeadMetricMm(row.s)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatButtonHeadMetricMm(row.t)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border-hairline bg-canvas px-4 py-3 space-y-1">
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Missing / Unconfirmed Fields:
                  </strong>{" "}
                  {BUTTON_HEAD_OMITTED_FIELDS_NOTE}{" "}
                  {BUTTON_HEAD_PLANT_ENVELOPE_NOTE}{" "}
                  {BUTTON_HEAD_LENGTH_AVAILABILITY_NOTICE}
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Verification Status:
                  </strong>{" "}
                  {BUTTON_HEAD_VERIFICATION_STATUS}.
                </p>
              </div>
            </div>
          )}

          {product.id === "hex-nuts" && (
            <div className="border border-border-strong bg-surface rounded-[2px] overflow-hidden">
              <div className="border-b border-border-hairline bg-canvas px-4 py-3 space-y-0.5">
                <h3 className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                  {HEX_NUT_DATASET_TITLE}
                </h3>
                <p className="font-body text-[0.75rem] text-ink-secondary">
                  Source: {HEX_NUT_SOURCE_LABEL} · Unit: mm · Click any row to
                  update the 3D Hex Nut
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">
                    {HEX_NUT_DATASET_TITLE} — all values in millimetres
                  </caption>
                  <thead>
                    <tr className="bg-charcoal text-ink-on-dark border-b-2 border-orange">
                      <th scope="col" className="sticky left-0 z-10 bg-charcoal px-4 py-3 font-body text-[0.8125rem] font-semibold">
                        Thread (d)
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        P <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Across flats s{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Height m{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                      <th scope="col" className="px-4 py-3 font-body text-[0.8125rem] font-semibold text-right">
                        Across corners e, min{" "}
                        <span className="font-normal text-steel">(mm)</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {HEX_NUT_DIMENSIONS.map((row, index) => {
                      const isSelected = row.diameter === hexNutDiameter;
                      return (
                        <tr
                          key={row.diameter}
                          aria-current={isSelected ? "true" : undefined}
                          onClick={() => setHexNutDiameter(row.diameter)}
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
                                ? "bg-orange-tint"
                                : index % 2 === 0
                                  ? "bg-surface"
                                  : "bg-canvas"
                            )}
                          >
                            {row.diameter}
                          </th>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatHexNutPitchMm(row.P)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatHexNutFlatsOrHeightMm(row.s)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatHexNutFlatsOrHeightMm(row.m)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-body text-[0.875rem] text-charcoal tabular-nums">
                            {formatHexNutCornersMm(row.eMin)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border-hairline bg-canvas px-4 py-3 space-y-1">
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Missing / Unconfirmed Fields:
                  </strong>{" "}
                  {HEX_NUT_OMITTED_FIELDS_NOTE}
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  <strong className="font-semibold text-charcoal">
                    Verification Status:
                  </strong>{" "}
                  {HEX_NUT_VERIFICATION_STATUS}.
                </p>
              </div>
            </div>
          )}

          {(product.id === "grub-screws" ||
            product.id === "washers" ||
            product.id === "studs") && (
            <div className="border border-border-strong bg-surface p-6 rounded-[2px] space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1">
                  <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Catalogue Source
                  </p>
                  <p className="font-body text-[0.875rem] font-medium text-charcoal">
                    Listed in UFPL catalogue Page 4 product categories (no
                    dimensional table printed in PDF).
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    3D Model Scope
                  </p>
                  <p className="font-body text-[0.875rem] text-ink-secondary">
                    {product.verificationStatus}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Overall Plant Envelope
                  </p>
                  <p className="font-body text-[0.875rem] text-ink-secondary">
                    M3 × 8 to M16 × 150 overall cold-forging range; exact
                    diameters, lengths, tolerances, and standards confirmed on
                    enquiry.
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
            <strong className="font-semibold text-charcoal">
              Materials &amp; Finishes Note:
            </strong>{" "}
            Base material grades (e.g., SS 304, SS 316, High Tensile, Mild
            Steel) and surface finishes are specified independently and
            confirmed per product family upon technical quotation review.
          </p>
        </Container>
      </Section>

      {/* SECTION D: PRESERVED QUOTATION ENQUIRY & SIBLING NAVIGATION */}
      <Section surface="canvas" spacing="md">
        <Container className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border border-charcoal bg-surface p-6 md:p-8 rounded-[2px]">
            <div className="space-y-2 max-w-[68ch]">
              <Eyebrow tone="accent">TECHNICAL QUOTATION REQUEST</Eyebrow>
              <Heading as="h2" variant="h3">
                Request a Quotation for {product.name}
                {activeDiameter ? ` (${activeDiameter})` : ""}
              </Heading>
              <Text variant="body-sm" tone="secondary" className="max-w-[54ch]">
                Your selected product
                {activeDiameter
                  ? ` and nominal diameter (${activeDiameter})`
                  : ""}{" "}
                will be preserved when navigating to the quotation enquiry
                section. Confirm exact lengths, thread specifications, material
                grades, and surface finishes with our engineering desk.
              </Text>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ButtonLink
                href={enquiryHref}
                variant="primary"
                size="lg"
                showArrow
                magnetic
              >
                Request Quotation
              </ButtonLink>
              <ButtonLink
                href="/products"
                transitionTypes={["nav-back"]}
                variant="outline"
                size="lg"
              >
                All Products
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-border-hairline pb-3">
              <Eyebrow>EXPLORE ALL COLD-FORGED 3D FAMILIES</Eyebrow>
              <Link
                href="/products"
                transitionTypes={["nav-back"]}
                className="group inline-flex items-center gap-1 font-body text-[0.8125rem] font-semibold text-charcoal hover:text-orange-text"
              >
                <span>Browse Full Catalogue</span>
                <ArrowRight
                  className="h-3.5 w-3.5 unipro-arrow-shift"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
              {siblingProducts.map((item) => (
                <Link
                  key={item.id}
                  href={item.route}
                  transitionTypes={["nav-forward"]}
                  className="group flex flex-col justify-between gap-1.5 border border-border-hairline bg-surface px-3 py-3 rounded-[2px] unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                    {item.productFamily}
                  </span>
                  <span className="font-heading text-[0.8125rem] font-semibold text-charcoal group-hover:text-orange-text">
                    {item.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
