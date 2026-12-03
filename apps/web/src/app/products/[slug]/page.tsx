import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProductDetailExperience } from "@/components/sections/ProductDetailExperience";
import {
  getProductFamilyById,
  isProductFamilyId,
  PHASE_ONE_PRODUCT_FAMILIES,
} from "@/data/product-families";

export function generateStaticParams() {
  return PHASE_ONE_PRODUCT_FAMILIES.map((family) => ({
    slug: family.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isProductFamilyId(slug)) {
    return {
      title: "Product Not Found — Unipro Fasteners Pvt. Ltd.",
    };
  }

  const product = getProductFamilyById(slug);
  return {
    title: `${product.name} — Product Specifications & 3D Inspection | Unipro Fasteners`,
    description: product.engineeringOverview,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isProductFamilyId(slug)) {
    notFound();
  }

  return <ProductDetailExperience productId={slug} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16">
              <div className="h-[480px] w-full animate-pulse rounded-[2px] border border-border-hairline bg-surface" />
            </div>
          }
        >
          <ProductDetailContent params={params} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
