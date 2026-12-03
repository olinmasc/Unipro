"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Check,
  Plus,
  ShoppingBag,
} from "lucide-react";
import {
  CinematicProductViewer,
  SHOWCASE_FINISH_SWATCHES,
  getRegisteredProduct,
} from "@/components/three";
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
  formatAllenDimensionMm,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDiameterLabel,
} from "@/data/allen-bolt-dimensions";
import {
  formatButtonHeadMetricMm,
  formatButtonHeadPitchMm,
  getButtonHeadDimensionByDiameter,
  type ButtonHeadDiameterLabel,
} from "@/data/button-head-dimensions";
import {
  formatCskHeadMetricMm,
  formatCskKeyEngagementMm,
  formatCskPitchMm,
  formatCskSocketMm,
  getCskBoltDimensionByDiameter,
  type CskBoltDiameterLabel,
} from "@/data/csk-bolt-dimensions";
import {
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
  type HexBoltDiameterLabel,
} from "@/data/hex-bolt-dimensions";
import {
  formatHexNutCornersMm,
  formatHexNutFlatsOrHeightMm,
  formatHexNutPitchMm,
  getHexNutDimensionByDiameter,
  type HexNutDiameterLabel,
} from "@/data/hex-nut-dimensions";
import {
  PHASE_ONE_PRODUCT_FAMILIES,
  type ProductFamilyId,
} from "@/data/product-families";
import { cn } from "@/lib/cn";
import {
  addQueuedEnquiryItem,
  getQueuedEnquiryItems,
  getQueuedEnquiryServerSnapshot,
  openRfqCartDrawer,
  subscribeEnquiryBus,
} from "@/lib/enquiry-bus";
import { playConfigLatch, playMechanicalClick } from "@/lib/sound";

const QUICK_SCALING_SIZES = ["M3", "M6", "M8", "M10", "M12", "M16"] as const;
const QUICK_LENGTH_OPTIONS = ["20 mm", "40 mm", "60 mm", "100 mm"] as const;
const QUICK_MOQ_CHIPS = ["500 pcs", "1,000 pcs", "5,000 pcs", "25,000+ pcs"] as const;

const CONFIG_MATERIAL_OPTIONS = [
  "Stainless Steel SS 304",
  "Stainless Steel SS 316",
  "High Tensile Grade 8.8",
  "High Tensile Grade 10.9",
  "High Tensile Grade 12.9",
  "Mild Steel (MS)",
  "Custom Alloy",
] as const;

const CONFIG_FINISH_OPTIONS = [
  "Natural Finish",
  "Blackodised",
  "Trivalent Blue (Zinc)",
  "Trivalent Yellow (Zinc)",
  "Dacromet Coated",
  "Hot Dip Galvanized",
  "Zinc Flake",
] as const;

function resolveDimensionMetrics(
  productId: ProductFamilyId,
  diameter: string
): Array<{ label: string; value: string }> {
  if (productId === "hex-bolts") {
    const s = getHexBoltDimensionByDiameter(diameter as HexBoltDiameterLabel);
    return [
      { label: "Nominal (d)", value: `${s.d} mm` },
      { label: "Pitch (P)", value: `${formatPitchMm(s.P)} mm` },
      { label: "Head Height (k)", value: `${formatHeadHeightMm(s.k)} mm` },
      { label: "Across Flats (s)", value: `${formatAcrossFlatsMm(s.s)} mm` },
    ];
  }
  if (productId === "allen-bolts") {
    const s = getAllenBoltDimensionByDiameter(diameter as AllenBoltDiameterLabel);
    return [
      { label: "Nominal (d)", value: `${s.d} mm` },
      { label: "Head Ø (dk max)", value: `${formatAllenDimensionMm(s.dkMax)} mm` },
      { label: "Head Height (k)", value: `${formatAllenDimensionMm(s.kMax)} mm` },
      { label: "Hex Socket (s / t)", value: `${formatAllenDimensionMm(s.s)} / ${formatAllenDimensionMm(s.t)} mm` },
    ];
  }
  if (productId === "csk-bolts") {
    const s = getCskBoltDimensionByDiameter(diameter as CskBoltDiameterLabel);
    return [
      { label: "Nominal (d)", value: `${s.d} mm` },
      { label: "Pitch (P)", value: `${formatCskPitchMm(s.P)} mm` },
      { label: "Head Ø (dk max)", value: `${formatCskHeadMetricMm(s.dkMax)} mm` },
      { label: "Socket / Depth (s / t)", value: `${formatCskSocketMm(s.s)} / ${formatCskKeyEngagementMm(s.t)} mm` },
    ];
  }
  if (productId === "button-head-screws") {
    const s = getButtonHeadDimensionByDiameter(diameter as ButtonHeadDiameterLabel);
    return [
      { label: "Nominal (d)", value: `${s.d} mm` },
      { label: "Pitch (P)", value: `${formatButtonHeadPitchMm(s.P)} mm` },
      { label: "Head Ø / Height", value: `${formatButtonHeadMetricMm(s.dkMax)} / ${formatButtonHeadMetricMm(s.kMax)} mm` },
      { label: "Socket (s / t)", value: `${formatButtonHeadMetricMm(s.s)} / ${formatButtonHeadMetricMm(s.t)} mm` },
    ];
  }
  if (productId === "hex-nuts") {
    const s = getHexNutDimensionByDiameter(diameter as HexNutDiameterLabel);
    return [
      { label: "Nominal (d)", value: `${s.d} mm` },
      { label: "Pitch (P)", value: `${formatHexNutPitchMm(s.P)} mm` },
      { label: "Flats / Height (s / m)", value: `${formatHexNutFlatsOrHeightMm(s.s)} / ${formatHexNutFlatsOrHeightMm(s.m)} mm` },
      { label: "Across Corners (e min)", value: `${formatHexNutCornersMm(s.eMin)} mm` },
    ];
  }
  return [];
}

function lengthStringToRatio(lengthStr: string): number {
  const num = parseFloat(lengthStr);
  if (Number.isNaN(num)) return 0.45;
  return Math.max(0.15, Math.min(1, (num - 8) / 142));
}

/**
 * Unified Interactive Product Command Center consolidating the 8 core fastener
 * families, live dark-studio 3D PBR shader stage, real-time size/dimension scaling,
 * and inline multi-item RFQ configurator.
 */
export function HomepageProductCommandCenter() {
  const rfqItems = useSyncExternalStore(
    subscribeEnquiryBus,
    getQueuedEnquiryItems,
    getQueuedEnquiryServerSnapshot
  );

  const [activeProductId, setActiveProductId] =
    useState<ProductFamilyId>("hex-bolts");
  const [selectedDiameter, setSelectedDiameter] = useState<string>("M8");
  const [lengthInput, setLengthInput] = useState<string>("40 mm");
  const [activeSwatchId, setActiveSwatchId] = useState<string>(
    SHOWCASE_FINISH_SWATCHES[0].id
  );
  const [configMaterial, setConfigMaterial] = useState<string>(
    CONFIG_MATERIAL_OPTIONS[1]
  );
  const [configFinish, setConfigFinish] = useState<string>(
    CONFIG_FINISH_OPTIONS[0]
  );
  const [configQuantity, setConfigQuantity] = useState<string>("1,000 pcs");
  const [justAdded, setJustAdded] = useState(false);

  const activeProduct = useMemo(
    () =>
      PHASE_ONE_PRODUCT_FAMILIES.find((item) => item.id === activeProductId) ??
      PHASE_ONE_PRODUCT_FAMILIES[0],
    [activeProductId]
  );
  const registryEntry = getRegisteredProduct(activeProduct.id);
  const supportedDiameters = registryEntry.supportedDiameters;

  // Ensure selected diameter stays valid when switching families (e.g. M14 -> Button Head)
  const resolvedDiameter = useMemo(() => {
    if (!supportedDiameters || supportedDiameters.length === 0) {
      return selectedDiameter;
    }
    if (supportedDiameters.includes(selectedDiameter)) {
      return selectedDiameter;
    }
    return registryEntry.defaultDiameter ?? supportedDiameters[0];
  }, [registryEntry.defaultDiameter, selectedDiameter, supportedDiameters]);

  const activeSwatch = useMemo(
    () =>
      SHOWCASE_FINISH_SWATCHES.find((s) => s.id === activeSwatchId) ??
      SHOWCASE_FINISH_SWATCHES[0],
    [activeSwatchId]
  );

  const liveMetrics = useMemo(
    () => resolveDimensionMetrics(activeProduct.id, resolvedDiameter),
    [activeProduct.id, resolvedDiameter]
  );

  const resolvedThreeDimensions = useMemo(() => {
    if (activeProduct.id === "hex-bolts") {
      return getHexBoltDimensionByDiameter(resolvedDiameter as HexBoltDiameterLabel);
    }
    if (activeProduct.id === "allen-bolts") {
      return getAllenBoltDimensionByDiameter(resolvedDiameter as AllenBoltDiameterLabel);
    }
    if (activeProduct.id === "csk-bolts") {
      return getCskBoltDimensionByDiameter(resolvedDiameter as CskBoltDiameterLabel);
    }
    if (activeProduct.id === "button-head-screws") {
      return getButtonHeadDimensionByDiameter(
        resolvedDiameter as ButtonHeadDiameterLabel
      );
    }
    if (activeProduct.id === "hex-nuts") {
      return getHexNutDimensionByDiameter(resolvedDiameter as HexNutDiameterLabel);
    }
    return undefined;
  }, [activeProduct.id, resolvedDiameter]);

  const handleSelectProduct = (id: ProductFamilyId) => {
    if (id === activeProductId) return;
    playConfigLatch();
    setActiveProductId(id);
    setJustAdded(false);
  };

  const handleSelectSwatch = (swatchId: string) => {
    const swatch = SHOWCASE_FINISH_SWATCHES.find((s) => s.id === swatchId);
    if (!swatch) return;
    playConfigLatch();
    setActiveSwatchId(swatchId);
    setConfigMaterial(swatch.rfqMaterial);
    setConfigFinish(swatch.rfqFinish);
  };

  const handleSelectSize = (dia: string) => {
    playConfigLatch();
    setSelectedDiameter(dia);
  };

  const handleAddToRfq = () => {
    playConfigLatch();
    addQueuedEnquiryItem({
      productId: activeProduct.id,
      productLabel: activeProduct.name,
      diameter: resolvedDiameter,
      length: registryEntry.supportsLengthPreview ? lengthInput.trim() || "Standard" : undefined,
      material: configMaterial,
      finish: configFinish,
      quantity: configQuantity.trim() || "1,000 pcs",
      note: `Configured via Interactive Product Command Center.`,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  const availableQuickSizes = useMemo(() => {
    if (!supportedDiameters || supportedDiameters.length === 0) {
      return QUICK_SCALING_SIZES;
    }
    return QUICK_SCALING_SIZES.filter((dia) => supportedDiameters.includes(dia));
  }, [supportedDiameters]);

  const lengthPreviewRatio = registryEntry.supportsLengthPreview
    ? lengthStringToRatio(lengthInput)
    : undefined;

  const darkStageControls = (
    <div className="space-y-3">
      {/* Real-Time PBR Material & Surface Finish Swatcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#C8C9C3]">
          Surface Coating Shader:
        </span>
        <span className="font-body text-[0.75rem] font-medium text-orange-on-dark">
          {activeSwatch.label}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Real-time 3D surface finish swatcher"
        className="flex flex-wrap items-center gap-2"
      >
        {SHOWCASE_FINISH_SWATCHES.map((swatch) => {
          const isSelected = swatch.id === activeSwatch.id;
          return (
            <button
              key={swatch.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-finish-swatch={swatch.id}
              onClick={() => handleSelectSwatch(swatch.id)}
              className={cn(
                "inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border px-2.5 py-1 font-body text-[0.75rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange",
                isSelected
                  ? "border-orange bg-[#242522] text-[#F5F3EE]"
                  : "border-[#2D2F2B] bg-[#161716] text-[#C8C9C3] hover:border-[#575953] hover:text-[#F5F3EE]"
              )}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-[1px] border border-white/25 shrink-0"
                style={{ backgroundColor: swatch.swatchHex }}
              />
              <span>{swatch.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Live Diameter Scaling Buttons inside 3D Viewport */}
      {availableQuickSizes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2A2C28] pt-3">
          <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#C8C9C3]">
            Live 3D Scale Size:
          </span>
          <div
            role="radiogroup"
            aria-label="Scale 3D fastener diameter"
            className="flex flex-wrap items-center gap-1.5"
          >
            {availableQuickSizes.map((dia) => {
              const isSelected = dia === resolvedDiameter;
              return (
                <button
                  key={dia}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-stage-size={dia}
                  onClick={() => handleSelectSize(dia)}
                  className={cn(
                    "inline-flex min-h-[34px] min-w-[44px] items-center justify-center rounded-[2px] border px-2 font-mono text-[0.75rem] font-semibold tabular-nums unipro-press transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-orange",
                    isSelected
                      ? "border-orange bg-orange text-charcoal"
                      : "border-[#2D2F2B] bg-[#161716] text-[#D8D7D2] hover:border-[#575953] hover:text-[#FFFFFF]"
                  )}
                >
                  {dia}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Section
      id="cinematic-showcase"
      surface="canvas"
      spacing="lg"
      borderBottom
      className="scroll-mt-20"
    >
      {/* Preserved anchor target for direct #core-products links */}
      <div id="core-products" className="scroll-mt-24" aria-hidden="true" />

      <Container className="space-y-8 md:space-y-9">
        {/* Command Center Editorial Header */}
        <ScrollReveal
          variant="headline"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-[64ch]">
            <Eyebrow tone="accent">
              02 / INTERACTIVE PRODUCT COMMAND CENTER
            </Eyebrow>
            <Heading as="h2" variant="h2">
              Eight Core Cold-Forged Families in Real-Time 3D
            </Heading>
            <Text variant="lead" tone="secondary">
              Select any fastener family, test surface coatings and metric
              diameters live on stage, and queue configured items straight into
              your RFQ Bill of Materials.
            </Text>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ButtonLink
              href="/products#spec-comparator"
              variant="outline"
              size="md"
              showArrow
            >
              Spec Comparator
            </ButtonLink>
            <ButtonLink
              href="/products"
              transitionTypes={["nav-forward"]}
              variant="secondary"
              size="md"
              showArrow
            >
              Full Catalogue
            </ButtonLink>
          </div>
        </ScrollReveal>

        {/* 8-Family Interactive Selector Strip (Consolidated Directory + Switcher) */}
        <div
          role="tablist"
          aria-label="Select fastener family in interactive command center"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2"
        >
          {PHASE_ONE_PRODUCT_FAMILIES.map((item) => {
            const isSelected = item.id === activeProduct.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-command-family={item.id}
                onClick={() => handleSelectProduct(item.id)}
                className={cn(
                  "group relative flex flex-col justify-between gap-1 rounded-[2px] border p-3 text-left unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                  isSelected
                    ? "border-charcoal bg-charcoal text-ink-on-dark"
                    : "border-border-hairline bg-surface text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={cn(
                      "font-mono text-[0.6875rem] font-semibold tabular-nums",
                      isSelected ? "text-orange-on-dark" : "text-ink-muted"
                    )}
                  >
                    {item.index}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[0.625rem] uppercase tracking-[0.06em]",
                      isSelected ? "text-steel" : "text-ink-secondary"
                    )}
                  >
                    {item.productFamily}
                  </span>
                </div>
                <span className="font-heading text-[0.8125rem] font-bold leading-tight">
                  {item.name}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[2px] origin-left bg-orange transition-transform duration-200 ease-[var(--ease-out)]",
                    isSelected ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Unified 12-Col Command Deck: 7 Cols Dark 3D Stage + 5 Cols Live Specs & Configurator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left 7 Cols: Live 3D Inspection Stage with Shader Swatcher & Scale Selector */}
          <div className="lg:col-span-7 min-w-0">
            <CinematicProductViewer
              key={activeProduct.id}
              productId={activeProduct.id}
              configuration={{
                diameter: resolvedDiameter,
                dimensions: resolvedThreeDimensions,
                materialId: activeSwatch.materialId,
                finishId: activeSwatch.finishId,
                lengthPreviewRatio,
              }}
              stageFooter={darkStageControls}
            />
          </div>

          {/* Right 5 Cols: Synchronized Dimensions + Inline Fastener RFQ Configurator */}
          <div className="lg:col-span-5 min-w-0 rounded-[2px] border-2 border-charcoal bg-surface p-5 md:p-6 space-y-5">
            {/* Family Title & Status */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
                  {activeProduct.index} / {activeProduct.productFamily}
                </span>
                <span className="rounded-[2px] border border-border-hairline bg-canvas px-2 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase text-charcoal">
                  Standard Metric Series
                </span>
              </div>
              <Heading as="h3" variant="h3">
                {activeProduct.name}
              </Heading>
              <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                {activeProduct.summary}
              </p>
            </div>

            {/* Live Tabular Dimensions Grid */}
            {liveMetrics.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                    Live Specification Readout ({resolvedDiameter})
                  </span>
                  <Link
                    href={`${activeProduct.route}?diameter=${encodeURIComponent(
                      resolvedDiameter
                    )}`}
                    className="font-body text-[0.75rem] font-semibold text-orange-text hover:underline"
                  >
                    Full Size Table
                  </Link>
                </div>
                <dl className="grid grid-cols-2 border border-border-hairline bg-canvas/45 divide-y divide-x divide-border-hairline">
                  {liveMetrics.map((metric) => (
                    <div key={metric.label} className="px-3 py-2.5">
                      <dt className="font-body text-[0.75rem] text-ink-secondary">
                        {metric.label}
                      </dt>
                      <dd className="font-heading text-[0.9375rem] font-bold text-charcoal tabular-nums">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <div className="border-l-2 border-orange bg-canvas/50 px-3.5 py-2.5 space-y-1">
                <p className="font-body text-[0.8125rem] font-semibold text-charcoal">
                  Custom Engineering &amp; Standard Thread Series
                </p>
                <p className="font-body text-[0.75rem] leading-5 text-ink-secondary">
                  {activeProduct.verificationStatus}
                </p>
              </div>
            )}

            <HairlineDivider />

            {/* Inline Buyer Fastener Configurator */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-charcoal">
                  Inline BOM Configurator
                </span>
                {rfqItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalClick();
                      openRfqCartDrawer();
                    }}
                    className="inline-flex items-center gap-1.5 font-body text-[0.75rem] font-semibold text-orange-text hover:underline cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                    <span>Open RFQ Cart ({rfqItems.length})</span>
                  </button>
                )}
              </div>

              {/* Family + Diameter / Length */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="cmd-family"
                    className="block font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Fastener Family
                  </label>
                  <select
                    id="cmd-family"
                    value={activeProduct.id}
                    onChange={(e) =>
                      handleSelectProduct(e.target.value as ProductFamilyId)
                    }
                    className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-2.5 font-body text-[0.8125rem] font-medium text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                  >
                    {PHASE_ONE_PRODUCT_FAMILIES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="cmd-diameter"
                    className="block font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Nominal Diameter
                  </label>
                  {supportedDiameters && supportedDiameters.length > 0 ? (
                    <select
                      id="cmd-diameter"
                      value={resolvedDiameter}
                      onChange={(e) => handleSelectSize(e.target.value)}
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-2.5 font-body text-[0.8125rem] font-medium text-charcoal tabular-nums focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    >
                      {supportedDiameters.map((dia) => (
                        <option key={dia} value={dia}>
                          {dia}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="cmd-diameter"
                      type="text"
                      value={selectedDiameter}
                      onChange={(e) => setSelectedDiameter(e.target.value)}
                      placeholder="e.g. M8"
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-3 font-body text-[0.8125rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  )}
                </div>
              </div>

              {/* Length Presets (for Bolts, Screws, Studs) */}
              {registryEntry.supportsLengthPreview && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="cmd-length"
                      className="font-body text-[0.75rem] font-semibold text-charcoal"
                    >
                      Nominal Length
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {QUICK_LENGTH_OPTIONS.map((lenOpt) => (
                        <button
                          key={lenOpt}
                          type="button"
                          onClick={() => {
                            playConfigLatch();
                            setLengthInput(lenOpt);
                          }}
                          className={cn(
                            "rounded-[2px] border px-2 py-0.5 font-mono text-[0.6875rem] font-semibold tabular-nums cursor-pointer",
                            lengthInput === lenOpt
                              ? "border-charcoal bg-charcoal text-ink-on-dark"
                              : "border-border-hairline bg-canvas text-ink-secondary hover:border-charcoal hover:text-charcoal"
                          )}
                        >
                          {lenOpt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="cmd-length"
                    type="text"
                    value={lengthInput}
                    onChange={(e) => setLengthInput(e.target.value)}
                    placeholder="e.g. 40 mm"
                    className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-3 font-body text-[0.8125rem] text-charcoal tabular-nums focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                  />
                </div>
              )}

              {/* Material Grade & Surface Finish */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="cmd-material"
                    className="block font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Material Grade
                  </label>
                  <select
                    id="cmd-material"
                    value={configMaterial}
                    onChange={(e) => setConfigMaterial(e.target.value)}
                    className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-2.5 font-body text-[0.8125rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                  >
                    {CONFIG_MATERIAL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="cmd-finish"
                    className="block font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Surface Finish
                  </label>
                  <select
                    id="cmd-finish"
                    value={configFinish}
                    onChange={(e) => {
                      const nextFinish = e.target.value;
                      setConfigFinish(nextFinish);
                      const matchingSwatch = SHOWCASE_FINISH_SWATCHES.find(
                        (s) => s.rfqFinish === nextFinish
                      );
                      if (matchingSwatch) {
                        setActiveSwatchId(matchingSwatch.id);
                      }
                    }}
                    className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-2.5 font-body text-[0.8125rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                  >
                    {CONFIG_FINISH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Order Quantity & Quick-Select MOQ Chips */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cmd-quantity"
                    className="font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Order Quantity
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {QUICK_MOQ_CHIPS.map((qtyChip) => (
                      <button
                        key={qtyChip}
                        type="button"
                        onClick={() => {
                          playConfigLatch();
                          setConfigQuantity(qtyChip);
                        }}
                        className={cn(
                          "rounded-[2px] border px-2 py-0.5 font-mono text-[0.6875rem] font-semibold tabular-nums cursor-pointer",
                          configQuantity === qtyChip
                            ? "border-charcoal bg-charcoal text-ink-on-dark"
                            : "border-border-hairline bg-canvas text-ink-secondary hover:border-charcoal hover:text-charcoal"
                        )}
                      >
                        {qtyChip}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="cmd-quantity"
                  type="text"
                  value={configQuantity}
                  onChange={(e) => setConfigQuantity(e.target.value)}
                  placeholder="e.g. 5,000 pcs"
                  className="h-10 w-full rounded-[2px] border border-border-strong bg-canvas/50 px-3 font-body text-[0.8125rem] text-charcoal tabular-nums focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  data-slot="cmd-add-to-rfq"
                  onClick={handleAddToRfq}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] border border-orange bg-orange px-4 font-body text-[0.875rem] font-semibold text-charcoal unipro-press transition-[background-color,transform] duration-150 hover:bg-orange-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-charcoal focus-visible:outline-offset-2"
                >
                  {justAdded ? (
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>
                    {justAdded
                      ? `Added ${activeProduct.name} (${resolvedDiameter}) to RFQ`
                      : "+ Add to RFQ List"}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={activeProduct.route}
                    transitionTypes={["nav-forward"]}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-border-strong bg-canvas px-3 font-body text-[0.75rem] font-semibold text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                  >
                    <span>Product Specs</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalClick();
                      openRfqCartDrawer();
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-charcoal bg-charcoal px-3 font-body text-[0.75rem] font-semibold text-ink-on-dark hover:bg-charcoal/90 cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-orange-on-dark" strokeWidth={1.7} aria-hidden="true" />
                    <span>Open RFQ Cart ({rfqItems.length})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
