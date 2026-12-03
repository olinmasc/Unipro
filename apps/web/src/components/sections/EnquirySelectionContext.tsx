"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  getProductFamilyById,
  isProductFamilyId,
} from "@/data/product-families";

/**
 * Reads preserved product & diameter query parameters (e.g. ?product=hex-bolts&diameter=M10#enquiry)
 * when navigating to the quotation enquiry section from any product detail page.
 */
export function EnquirySelectionContext() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");
  const diameterParam = searchParams.get("diameter");

  if (!productParam || !isProductFamilyId(productParam)) {
    return null;
  }

  const product = getProductFamilyById(productParam);
  const safeDiameter =
    diameterParam && /^M\d{1,2}$/.test(diameterParam) ? diameterParam : null;

  return (
    <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-orange/45 bg-surface px-5 py-4 rounded-[2px]">
      <div className="space-y-0.5">
        <p className="inline-flex items-center gap-1.5 font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
          <span className="h-1.5 w-1.5 rounded-full bg-orange" aria-hidden="true" />
          Selected Quotation Context Preserved
        </p>
        <p className="font-body text-[0.875rem] text-charcoal">
          Enquiring about{" "}
          <strong className="font-semibold">{product.name}</strong>
          {safeDiameter ? (
            <>
              {" "}
              · Nominal Diameter{" "}
              <strong className="font-semibold tabular-nums">
                {safeDiameter}
              </strong>
            </>
          ) : null}
          .
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href={product.route}
          className="font-body text-[0.75rem] font-semibold text-charcoal underline underline-offset-4 hover:text-orange-text"
        >
          Return to {product.name}
        </Link>
        <Link
          href="/#enquiry"
          className="font-body text-[0.75rem] font-medium text-ink-secondary hover:text-charcoal"
        >
          Clear
        </Link>
      </div>
    </div>
  );
}
