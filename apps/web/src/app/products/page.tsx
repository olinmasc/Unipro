import type { Metadata } from "next";
import { RouteTransition } from "@/components/ui";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProductCatalogueSection } from "@/components/sections/ProductCatalogueSection";

export const metadata: Metadata = {
  title: "Product Catalogue",
  description:
    "Explore all eight precision cold-forged fastener families from Unipro Fasteners Pvt. Ltd., with standard metric dimensional tables and interactive 3D engineering inspection.",
};

export default function ProductsCataloguePage() {
  return (
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <ProductCatalogueSection />
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
