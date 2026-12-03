import { Suspense } from "react";
import { RouteTransition } from "@/components/ui";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomepageCapabilitiesSection } from "@/components/sections/HomepageCapabilitiesSection";
import { HomepageCinematicCarousel } from "@/components/sections/HomepageCinematicCarousel";
import { HomepageEnquirySection } from "@/components/sections/HomepageEnquirySection";
import { HomepageIndustriesSection } from "@/components/sections/HomepageIndustriesSection";
import { ProductShowcaseSection } from "@/components/sections/ProductShowcaseSection";
import { Scroll3DStorySection } from "@/components/sections/Scroll3DStorySection";

export default function HomePage() {
  return (
    <RouteTransition>
      <div className="flex min-h-screen flex-col bg-canvas text-charcoal">
        <SiteHeader />

        <main id="main-content" className="flex-1">
          <HeroSection />
          <Scroll3DStorySection />
          <HomepageCinematicCarousel />
          <ProductShowcaseSection />
          <HomepageCapabilitiesSection />
          <HomepageIndustriesSection />

          <Suspense fallback={null}>
            <HomepageEnquirySection />
          </Suspense>
        </main>

        <SiteFooter />
      </div>
    </RouteTransition>
  );
}
