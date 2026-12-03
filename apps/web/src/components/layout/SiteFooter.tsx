import Link from "next/link";
import { BrandLogo, Container } from "@/components/ui";
import { PHASE_ONE_PRODUCT_FAMILIES } from "@/data/product-families";

export function SiteFooter() {
  return (
    <footer className="bg-charcoal text-[#F5F3EE] border-t border-[#3C3E39]">
      <Container className="py-12 md:py-16 space-y-10">
        {/* Top Identity Row — Original UF Logo inside crisp light badge */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#3C3E39] pb-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center rounded-[2px] bg-canvas px-3 py-2 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              <BrandLogo surface="light" size="sm" showWordmark={false} />
            </Link>
            <div className="space-y-0.5">
              <p className="font-heading text-[1rem] font-bold tracking-[0.02em] text-[#F5F3EE]">
                UNIPRO FASTENERS PVT. LTD.
              </p>
              <p className="font-body text-[0.8125rem] text-[#A8AAA5]">
                Manufacturers of Stainless Steel and High Tensile Fasteners ·
                Est. 2000
              </p>
            </div>
          </div>

          <Link
            href="/products"
            transitionTypes={["nav-forward"]}
            className="inline-flex min-h-[42px] w-fit items-center rounded-[2px] border border-[#575953] px-4 font-body text-[0.8125rem] font-semibold text-[#F5F3EE] unipro-press transition-[border-color,color,transform] duration-150 hover:border-orange hover:text-orange-on-dark"
          >
            Explore All 8 Products in 3D →
          </Link>
        </div>

        {/* 4-Column Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Core Fastener Families
            </p>
            <ul className="grid grid-cols-1 gap-0.5 md:gap-1.5 font-body text-[0.8125rem] text-[#D8D7D2]">
              {PHASE_ONE_PRODUCT_FAMILIES.map((family) => (
                <li key={family.id}>
                  <Link
                    href={family.route}
                    transitionTypes={["nav-forward"]}
                    className="inline-flex min-h-[44px] md:min-h-0 items-center transition-colors duration-150 hover:text-[#FFFFFF]"
                  >
                    {family.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Engineering &amp; Capabilities
            </p>
            <ul className="space-y-0.5 md:space-y-2 font-body text-[0.8125rem] text-[#D8D7D2]">
              <li>
                <Link href="/#cinematic-showcase" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Interactive 3D Product Showcase
                </Link>
              </li>
              <li>
                <Link href="/capabilities" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Cold Forging &amp; Thread Rolling (M3–M16)
                </Link>
              </li>
              <li>
                <Link href="/products#spec-comparator" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Side-by-Side Spec Comparator
                </Link>
              </li>
              <li>
                <a
                  href="/downloads/unipro-fasteners-catalogue.pdf"
                  download="Unipro-Fasteners-Catalogue.pdf"
                  className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]"
                >
                  Download Catalogue PDF
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Company
            </p>
            <ul className="space-y-0.5 md:space-y-2 font-body text-[0.8125rem] text-[#D8D7D2]">
              <li>
                <Link href="/products" transitionTypes={["nav-forward"]} className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Full Product Catalogue
                </Link>
              </li>
              <li>
                <Link href="/industries" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Industries Served (15 Sectors)
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  About Unipro (Formerly AVS Fasteners)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex min-h-[44px] md:min-h-0 items-center hover:text-[#FFFFFF]">
                  Contact &amp; Request a Quotation
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
              Head Office &amp; Plant
            </p>
            <div className="space-y-2 font-body text-[0.8125rem] leading-5 text-[#C8C9C3]">
              <p>
                Gala 5 &amp; 6, Ambaji Industrial Estate, Patel Wadi, Range
                Office, Vasai East, Maharashtra, 401208, IN
              </p>
              <p className="tabular-nums">
                +91 93236 18548 · +91 93236 18547
              </p>
              <p>
                <a
                  href="mailto:ufplalways@gmail.com"
                  className="inline-flex min-h-[44px] md:min-h-0 items-center underline underline-offset-4 hover:text-[#FFFFFF]"
                >
                  ufplalways@gmail.com
                </a>
              </p>
              <p className="text-[0.75rem] text-[#A8AAA5]">
                Precision Cold-Forged &amp; CNC-Finished Fasteners · Custom Tolerances Confirmed on RFQ
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#3C3E39] pt-6 font-body text-[0.75rem] text-[#A8AAA5]">
          <span>
            © Unipro Fasteners Pvt. Ltd. (Formerly AVS Fasteners)
          </span>
          <span>Precision. Reliability. Engineering. · Est. 2000</span>
        </div>
      </Container>
    </footer>
  );
}
