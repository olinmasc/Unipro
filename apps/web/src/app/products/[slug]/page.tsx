import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RouteTransition } from "@/components/ui";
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
    title: `${product.name} — Specifications & 3D Inspection`,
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
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <Suspense
            fallback={
              <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-14 space-y-8">
                <div className="space-y-3">
                  <div className="h-4 w-48 rounded-[2px] bg-surface-subtle animate-pulse" />
                  <div className="h-10 w-72 rounded-[2px] bg-surface-subtle animate-pulse" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-8 h-[480px] rounded-[2px] border border-border-hairline bg-[#0E0F10]" />
                  <div className="lg:col-span-4 h-[480px] rounded-[2px] border border-border-hairline bg-surface animate-pulse" />
                </div>
              </div>
            }
          >
            <ProductDetailContent params={params} />
          </Suspense>
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
