"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Box, Search, X } from "lucide-react";
import {
  ButtonLink,
  Container,
  Eyebrow,
  HairlineDivider,
  Heading,
  InertialCard,
  ScrollReveal,
  Section,
  StaggerGrid,
  StaggerItem,
  Text,
} from "@/components/ui";
import {
  PHASE_ONE_PRODUCT_FAMILIES,
  PRODUCT_FAMILY_GROUPS,
  type ProductFamilyGroup,
} from "@/data/product-families";
import { cn } from "@/lib/cn";
import { ProductFamilySchematic } from "./ProductFamilySchematic";
import { FastenerSpecComparator } from "./FastenerSpecComparator";

type FamilyFilter = "All" | ProductFamilyGroup;

export function ProductCatalogueSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<FamilyFilter>("All");

  const familyCounts = useMemo(() => {
    const counts: Record<FamilyFilter, number> = {
      All: PHASE_ONE_PRODUCT_FAMILIES.length,
      Bolts: 0,
      Screws: 0,
      Nuts: 0,
      Washers: 0,
      Studs: 0,
    };
    for (const item of PHASE_ONE_PRODUCT_FAMILIES) {
      counts[item.productFamily] += 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PHASE_ONE_PRODUCT_FAMILIES.filter((product) => {
      if (selectedFamily !== "All" && product.productFamily !== selectedFamily) {
        return false;
      }
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.productFamily.toLowerCase().includes(query) ||
        product.summary.toLowerCase().includes(query) ||
        product.searchKeywords.some((kw) => kw.includes(query))
      );
    });
  }, [searchQuery, selectedFamily]);

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedFamily !== "All";

  return (
    <Section surface="canvas" spacing="lg" borderBottom>
      <Container className="space-y-8 md:space-y-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-body text-[0.75rem] font-medium text-ink-secondary"
        >
          <Link
            href="/"
            transitionTypes={["nav-back"]}
            className="transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal font-semibold">Products</span>
        </nav>

        {/* Editorial Header */}
        <div
          data-enter
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end"
        >
          <div className="lg:col-span-8 space-y-3">
            <Eyebrow>STANDARD METRIC CATALOGUE · EIGHT CORE FAMILIES</Eyebrow>
            <Heading as="h1" variant="h1">
              Industrial Fastener Catalogue
            </Heading>
            <Text variant="lead" tone="secondary" className="max-w-[58ch]">
              Explore our eight core cold-forged product families with
              ISO / DIN compliant dimensional tables and interactive 3D
              engineering inspection across the M3 × 8 to M16 × 150 plant envelope.
            </Text>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/downloads/unipro-fasteners-catalogue.pdf"
                download="Unipro-Fasteners-Catalogue.pdf"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[2px] border border-border-strong bg-surface px-4 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press transition-colors hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                Catalogue PDF
              </a>
              <ButtonLink
                href="/contact"
                variant="primary"
                size="md"
                showArrow
                magnetic
              >
                Request a Quotation
              </ButtonLink>
            </div>
            <span className="font-body text-[0.75rem] text-ink-secondary lg:text-right">
              Standard Metric Series (ISO / DIN Compliant) · Custom Tolerances Confirmed on RFQ
            </span>
          </div>
        </div>

        <HairlineDivider />

        {/* Search & Product Family Filter Bar (Mobile horizontal scroll rail prevents multi-row sprawl) */}
        <div className="border border-border-strong bg-surface p-4 md:p-5 rounded-[2px] space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Search Input */}
            <div className="lg:col-span-5 relative">
              <label htmlFor="catalogue-search" className="sr-only">
                Search products by name
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                id="catalogue-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products (e.g. Hex, CSK, Washers)..."
                className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/60 pl-10 pr-10 font-body text-[0.875rem] text-charcoal placeholder:text-ink-muted focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear product search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-ink-secondary hover:bg-surface-subtle hover:text-charcoal cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Product Family Filters */}
            <div
              role="group"
              aria-label="Filter by product family"
              className="lg:col-span-7 flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap lg:justify-end"
            >
              {(["All", ...PRODUCT_FAMILY_GROUPS] as const).map((group) => {
                const isActive = selectedFamily === group;
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedFamily(group)}
                    className={cn(
                      "inline-flex min-h-[42px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-[2px] border px-3 font-body text-[0.8125rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      isActive
                        ? "border-charcoal bg-charcoal text-ink-on-dark"
                        : "border-border-hairline bg-canvas/50 text-charcoal hover:border-charcoal hover:bg-surface-subtle"
                    )}
                  >
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{group === "All" ? "All Families" : group}</span>
                    <span
                      className={cn(
                        "text-[0.75rem] tabular-nums",
                        isActive ? "text-steel" : "text-ink-muted"
                      )}
                    >
                      ({familyCounts[group]})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-3"
          >
            <p className="font-body text-[0.75rem] font-medium text-ink-secondary tabular-nums">
              Showing{" "}
              <strong className="text-charcoal">
                {filteredProducts.length}
              </strong>{" "}
              of {PHASE_ONE_PRODUCT_FAMILIES.length} core product families
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFamily("All");
                }}
                className="font-body text-[0.75rem] font-semibold text-orange-text hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <StaggerGrid
            active={!hasActiveFilters}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {filteredProducts.map((product, idx) => (
              <StaggerItem key={product.id} index={idx} className="flex flex-col">
                <article className="group relative flex flex-1 flex-col">
                  <InertialCard className="relative flex flex-1 flex-col border border-border-hairline bg-surface rounded-[2px] unipro-card-surface">
                    {/* Animated Top Orange Hover Accent */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-orange transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-x-100"
                    />

                    {/* Clickable Schematic Preview Frame */}
                    <Link
                      href={product.route}
                      transitionTypes={["nav-forward"]}
                      aria-label={`View ${product.name} product page`}
                      className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border-hairline bg-surface focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
                    >
                      <div className="h-full w-full unipro-schematic-zoom">
                        <ProductFamilySchematic
                          familyId={product.id}
                          familyName={product.name}
                        />
                      </div>
                      <span className="absolute top-3 left-3 border border-border-hairline bg-canvas px-2 py-0.5 font-body text-[0.75rem] font-semibold tracking-[0.06em] text-charcoal tabular-nums rounded-[2px]">
                        {product.index}
                      </span>

                      {product.cinematicAvailable ? (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 border border-charcoal bg-charcoal px-2 py-0.5 font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-ink-on-dark rounded-[2px]">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                            aria-hidden="true"
                          />
                          3D
                        </span>
                      ) : product.base3dAvailable ? (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 border border-border-strong bg-surface/95 px-2 py-0.5 font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-charcoal rounded-[2px]">
                          <Box className="h-3 w-3 text-orange-text" strokeWidth={1.7} aria-hidden="true" />
                          3D Viewer
                        </span>
                      ) : null}
                    </Link>

                    {/* Technical Specification Notice */}
                    <p className="border-b border-border-hairline bg-canvas/60 px-5 py-1.5 font-body text-[0.75rem] leading-4 text-ink-secondary">
                      Standard Metric Series · Custom Tolerances on RFQ
                    </p>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                            {product.productFamily}
                          </span>
                          <Heading as="h2" variant="h4">
                            <Link
                              href={product.route}
                              transitionTypes={["nav-forward"]}
                              className="transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                            >
                              {product.name}
                            </Link>
                          </Heading>
                          <p className="font-body text-[0.75rem] font-semibold text-orange-text">
                            {product.catalogueLabel}
                          </p>
                        </div>

                        <p className="font-body text-[0.875rem] leading-5 text-ink-secondary">
                          {product.summary}
                        </p>

                        <p className="font-body text-[0.75rem] leading-5 text-ink-muted border-l-2 border-border-strong pl-2.5 tabular-nums">
                          {product.specStatus}
                        </p>
                      </div>

                      {/* Card Actions */}
                      <div className="border-t border-border-hairline pt-3.5 space-y-2.5">
                        <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                          {product.availabilityNote}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={product.route}
                            transitionTypes={["nav-forward"]}
                            className="inline-flex min-h-[38px] items-center gap-1.5 font-body text-[0.8125rem] font-semibold text-charcoal transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                          >
                            <span>View Product</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 unipro-arrow-shift"
                              strokeWidth={1.7}
                              aria-hidden="true"
                            />
                          </Link>

                          {product.cinematicAvailable && (
                            <Link
                              href={`${product.route}#cinematic-stage`}
                              transitionTypes={["nav-forward"]}
                              className="inline-flex min-h-[34px] items-center gap-1 border border-charcoal bg-charcoal px-2.5 rounded-[2px] font-body text-[0.75rem] font-semibold text-ink-on-dark transition-colors hover:border-orange hover:text-orange-on-dark focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                            >
                              <span>Inspect in 3D</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </InertialCard>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          <div className="border border-border-hairline bg-surface px-6 py-12 text-center rounded-[2px] space-y-3 unipro-panel-in">
            <p className="font-heading text-[1rem] font-semibold text-charcoal">
              No matching products found
            </p>
            <p className="font-body text-[0.875rem] text-ink-secondary">
              Try searching for Hex Bolts, Allen Bolts, CSK Bolts, Button Head
              Screws, Grub Screws, Hex Nuts, Washers, or Studs.
            </p>
            <div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFamily("All");
                }}
                className="inline-flex min-h-[40px] items-center border border-charcoal bg-charcoal px-4 rounded-[2px] font-body text-[0.8125rem] font-semibold text-ink-on-dark unipro-press hover:bg-charcoal/90 cursor-pointer"
              >
                Show All Eight Families
              </button>
            </div>
          </div>
        )}

        {/* Interactive Side-by-Side Diameter Spec Comparator */}
        <FastenerSpecComparator />

        {/* Custom Drawing & Quotation Banner */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-border-strong bg-surface px-5 py-5 md:px-6 rounded-[2px]">
          <div className="space-y-1 max-w-[66ch]">
            <Eyebrow>CUSTOM ENGINEERING &amp; PROGRESSIVE CATALOGUE</Eyebrow>
            <Text variant="body-sm" tone="secondary">
              Need additional fastener categories, specific material grades,
              surface finishes, or custom partial forged – CNC finished parts?
              Submit a quotation request for review.
            </Text>
          </div>
          <ButtonLink
            href="/#enquiry"
            variant="primary"
            size="md"
            showArrow
            magnetic
            className="shrink-0 w-fit"
          >
            Request a Quotation
          </ButtonLink>
        </ScrollReveal>
      </Container>
    </Section>
  );
}
