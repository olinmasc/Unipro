/**
 * Verified Navigation & Phase 1 Scope Data
 * Source of truth: src/data/product-families.ts, docs/DATA_VERIFICATION.md & docs/HOMEPAGE_DESIGN_SPEC.md
 */

import {
  PHASE_ONE_PRODUCT_FAMILIES,
  type ProductFamilyItem,
} from "./product-families";

export type ProductFamilyNavItem = Pick<
  ProductFamilyItem,
  | "id"
  | "name"
  | "productFamily"
  | "catalogueLabel"
  | "specStatus"
  | "cinematicAvailable"
  | "base3dAvailable"
  | "searchKeywords"
> & {
  href: `/products/${ProductFamilyItem["id"]}`;
};

export interface CapabilityNavItem {
  id: string;
  title: string;
  description: string;
  href: string;
}

export interface TopNavItem {
  id: string;
  label: string;
  href: string;
  hasDropdown?: "products" | "capabilities";
}

export const PHASE_ONE_FAMILIES: readonly ProductFamilyNavItem[] =
  PHASE_ONE_PRODUCT_FAMILIES.map((family) => ({
    id: family.id,
    name: family.name,
    productFamily: family.productFamily,
    catalogueLabel: family.catalogueLabel,
    specStatus: family.specStatus,
    cinematicAvailable: family.cinematicAvailable,
    base3dAvailable: family.base3dAvailable,
    searchKeywords: family.searchKeywords,
    href: family.route,
  }));

export const CAPABILITY_NAV_ITEMS: readonly CapabilityNavItem[] = [
  {
    id: "manufacturing",
    title: "Manufacturing & Cold Forging",
    description:
      "Multi-stage cold forging and thread rolling (M3–M16 overall envelope)",
    href: "/#capabilities",
  },
  {
    id: "materials",
    title: "Materials & Grades",
    description:
      "Stainless steel, high tensile, and specialty alloy comparison data",
    href: "/#materials",
  },
  {
    id: "quality",
    title: "Tooling, QC & Thread Systems",
    description:
      "Carbide die management, QC departments, and 12 thread specifications",
    href: "/#quality",
  },
] as const;

export const PRIMARY_NAV_LINKS: readonly TopNavItem[] = [
  {
    id: "products",
    label: "Products",
    href: "/products",
    hasDropdown: "products",
  },
  {
    id: "capabilities",
    label: "Capabilities",
    href: "/capabilities",
    hasDropdown: "capabilities",
  },
  { id: "industries", label: "Industries", href: "/industries" },
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export interface SearchableEntry {
  id: string;
  title: string;
  category: "Product" | "Catalogue" | "Capability" | "Material Focus";
  detail: string;
  href: string;
  keywords: readonly string[];
  badge?: string;
}

export const STAGE_TWO_SEARCH_INDEX: readonly SearchableEntry[] = [
  ...PHASE_ONE_FAMILIES.map((family) => ({
    id: family.id,
    title: family.name,
    category: "Product" as const,
    detail: `${family.catalogueLabel} — ${family.specStatus}`,
    href: family.href,
    keywords: [
      family.name.toLowerCase(),
      family.productFamily.toLowerCase(),
      ...family.searchKeywords,
    ],
    badge: family.cinematicAvailable
      ? "Cinematic 3D"
      : family.base3dAvailable
        ? "Interactive 3D"
        : undefined,
  })),
  {
    id: "all-products-catalogue",
    title: "All Standard Metric Products Catalogue",
    category: "Catalogue",
    detail: "Browse, search, and compare all eight cold-forged fastener families",
    href: "/products",
    keywords: ["catalogue", "catalog", "products", "all", "browse", "filter"],
  },
  {
    id: "cold-forging",
    title: "Multi-Stage Cold Forging",
    category: "Capability",
    detail: "Overall plant envelope M3 × 8 to M16 × 150",
    href: "/#capabilities",
    keywords: ["cold forging", "forging", "thread rolling", "m3", "m16"],
  },
  {
    id: "custom-cnc",
    title: "Custom Drawings & Partial Forged – CNC Finished",
    category: "Capability",
    detail: "Manufactured to customer engineering drawings",
    href: "/#capabilities",
    keywords: ["custom", "cnc", "drawing", "engineering drawing"],
  },
  {
    id: "ss-304-316",
    title: "Stainless Steel SS 304 & SS 316",
    category: "Material Focus",
    detail:
      "Core stainless steel focus grades (compatibility confirmed per product)",
    href: "/#materials",
    keywords: ["stainless", "ss 304", "ss 316", "ss304", "ss316", "material"],
  },
  {
    id: "high-tensile",
    title: "High Tensile 8.8, 10.9 & 12.9",
    category: "Material Focus",
    detail: "Core high tensile grades (compatibility confirmed per product)",
    href: "/#materials",
    keywords: ["high tensile", "8.8", "10.9", "12.9", "mild steel", "material"],
  },
] as const;
