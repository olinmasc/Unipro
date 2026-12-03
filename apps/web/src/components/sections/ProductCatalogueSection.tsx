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
  Section,
  Text,
} from "@/components/ui";
import {
  PHASE_ONE_PRODUCT_FAMILIES,
  PRODUCT_FAMILY_GROUPS,
  type ProductFamilyGroup,
} from "@/data/product-families";
import { cn } from "@/lib/cn";
import { ProductFamilySchematic } from "./ProductFamilySchematic";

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
            className="transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal font-semibold">Products</span>
        </nav>

        {/* Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <Eyebrow>PHASE 1 PRODUCT CATALOGUE · EIGHT CORE FAMILIES</Eyebrow>
            <Heading as="h1" variant="h1">
              Industrial Fastener Catalogue
            </Heading>
            <Text variant="lead" tone="secondary" measure>
              Explore Unipro Fasteners&apos; eight Phase 1 product families,
              transcribed catalogue dimensional references, and interactive 3D
              engineering models. Overall plant manufacturing envelope: M3 × 8
              to M16 × 150.
            </Text>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-2.5">
            <ButtonLink href="/#enquiry" variant="primary" size="md" showArrow>
              Request a Quotation
            </ButtonLink>
            <span className="font-body text-[0.75rem] text-ink-secondary lg:text-right">
              Standard mappings &amp; dimensions subject to company confirmation
            </span>
          </div>
        </div>

        <HairlineDivider />

        {/* Search & Product Family Filter Bar */}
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
                placeholder="Search products by name (e.g. Hex Bolts, CSK, Washers)..."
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
              className="lg:col-span-7 flex flex-wrap items-center gap-2 lg:justify-end"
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
                      "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-[2px] border px-3 font-body text-[0.8125rem] font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-3">
            <p className="font-body text-[0.75rem] font-medium text-ink-secondary tabular-nums">
              Showing{" "}
              <strong className="text-charcoal">
                {filteredProducts.length}
              </strong>{" "}
              of {PHASE_ONE_PRODUCT_FAMILIES.length} Phase 1 product families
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group relative flex flex-col"
              >
                <div className="relative flex flex-1 flex-col border border-border-hairline bg-surface rounded-[2px] transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-translate-y-0.5 group-hover:border-charcoal group-hover:shadow-[0_10px_28px_-14px_rgba(36,37,34,0.24)]">
                  {/* Animated Top Orange Hover Accent */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-orange transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100"
                  />

                {/* Clickable Schematic Preview Frame */}
                <Link
                  href={product.route}
                  aria-label={`View ${product.name} product page`}
                  className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border-hairline bg-surface focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
                >
                  <div className="h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.02]">
                    <ProductFamilySchematic
                      familyId={product.id}
                      familyName={product.name}
                    />
                  </div>
                  <span className="absolute top-3 left-3 border border-border-hairline bg-canvas px-2 py-0.5 font-body text-[0.6875rem] font-semibold tracking-[0.06em] text-charcoal tabular-nums rounded-[2px]">
                    {product.index}
                  </span>

                  {product.cinematicAvailable ? (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 border border-charcoal bg-charcoal px-2 py-0.5 font-body text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-ink-on-dark rounded-[2px]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                        aria-hidden="true"
                      />
                      Cinematic 3D
                    </span>
                  ) : product.base3dAvailable ? (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 border border-border-strong bg-surface/95 px-2 py-0.5 font-body text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-charcoal rounded-[2px]">
                      <Box className="h-3 w-3 text-orange-text" strokeWidth={1.7} aria-hidden="true" />
                      3D Viewer
                    </span>
                  ) : null}

                  <span className="absolute bottom-2.5 right-3 bg-surface/95 px-1.5 py-0.5 font-body text-[0.625rem] font-medium uppercase tracking-[0.06em] text-ink-secondary border border-border-hairline rounded-[2px]">
                    Technical Schematic
                  </span>
                </Link>

                {/* Discreet Schematic Disclaimer */}
                <p className="border-b border-border-hairline bg-canvas/60 px-5 py-1.5 font-body text-[0.6875rem] leading-4 text-ink-secondary">
                  Illustrative geometry · Not to scale
                </p>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <span className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                        {product.productFamily}
                      </span>
                      <Heading as="h2" variant="h4">
                        <Link
                          href={product.route}
                          className="transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                        >
                          {product.name}
                        </Link>
                      </Heading>
                      <p className="font-body text-[0.75rem] font-semibold text-orange-text">
                        {product.catalogueLabel}
                      </p>
                    </div>

                    <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                      {product.summary}
                    </p>

                    <p className="font-body text-[0.75rem] leading-4 text-ink-muted border-l-2 border-border-strong pl-2.5 tabular-nums">
                      {product.specStatus}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="border-t border-border-hairline pt-3.5 space-y-2.5">
                    <p className="font-body text-[0.6875rem] leading-4 text-ink-secondary">
                      {product.availabilityNote}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={product.route}
                        className="inline-flex min-h-[36px] items-center gap-1.5 font-body text-[0.8125rem] font-semibold text-charcoal transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                      >
                        <span>View Product</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                      </Link>

                      {product.cinematicAvailable && (
                        <Link
                          href={`${product.route}#cinematic-stage`}
                          className="inline-flex min-h-[32px] items-center gap-1 border border-charcoal bg-charcoal px-2.5 rounded-[2px] font-body text-[0.6875rem] font-semibold text-ink-on-dark transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                        >
                          <span>Inspect in 3D</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-border-hairline bg-surface px-6 py-12 text-center rounded-[2px] space-y-3">
            <p className="font-heading text-[1rem] font-semibold text-charcoal">
              No matching Phase 1 products found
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
                className="inline-flex min-h-[40px] items-center border border-charcoal bg-charcoal px-4 rounded-[2px] font-body text-[0.8125rem] font-semibold text-ink-on-dark hover:bg-charcoal/90 cursor-pointer"
              >
                Show All Eight Families
              </button>
            </div>
          </div>
        )}

        {/* Custom Drawing & Quotation Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-border-strong bg-surface px-5 py-5 md:px-6 rounded-[2px]">
          <div className="space-y-1 max-w-[74ch]">
            <Eyebrow>CUSTOM ENGINEERING &amp; PROGRESSIVE CATALOGUE</Eyebrow>
            <Text variant="body-sm" tone="secondary">
              Need additional fastener categories, specific material grades,
              surface finishes, or custom partial forged – CNC finished parts
              built to engineering drawings? Submit a quotation request for
              technical review.
            </Text>
          </div>
          <ButtonLink
            href="/#enquiry"
            variant="primary"
            size="md"
            showArrow
            className="shrink-0 w-fit"
          >
            Request a Quotation
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
