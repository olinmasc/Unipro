"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import {
  Container,
  Eyebrow,
  Heading,
  Section,
  Text,
} from "@/components/ui";
import {
  getProductFamilyById,
  isProductFamilyId,
  PHASE_ONE_PRODUCT_FAMILIES,
} from "@/data/product-families";

const MATERIAL_OPTIONS = [
  "Not specified / Advise on review",
  "Stainless Steel SS 304",
  "Stainless Steel SS 316",
  "High Tensile 8.8",
  "High Tensile 10.9",
  "High Tensile 12.9",
  "Mild Steel (MS)",
  "Specialty Alloy / Custom Grade",
] as const;

const FINISH_OPTIONS = [
  "Not specified / Advise on review",
  "Natural Finish",
  "Blackodised",
  "Trivalent Blue (Zinc)",
  "Trivalent Yellow (Zinc)",
  "Hot Dip Galvanized",
  "GI Plating",
  "Dacromet Coated",
  "Electro Polished",
  "Zinc Flake / ENP / Other",
] as const;

interface SubmittedQuotationSummary {
  name: string;
  company: string;
  email: string;
  phone: string;
  productLabel: string;
  sizeDetail: string;
  material: string;
  finish: string;
  quantity: string;
  notes: string;
}

export function HomepageEnquirySection() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");
  const diameterParam = searchParams.get("diameter");

  const preselectedProduct =
    productParam && isProductFamilyId(productParam)
      ? getProductFamilyById(productParam)
      : null;
  const preselectedDiameter =
    diameterParam && /^M\d{1,2}$/.test(diameterParam) ? diameterParam : null;

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [sizeDetail, setSizeDetail] = useState<string>("");
  const [material, setMaterial] = useState<string>(MATERIAL_OPTIONS[0]);
  const [finish, setFinish] = useState<string>(FINISH_OPTIONS[0]);
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedQuotationSummary | null>(
    null
  );

  const effectiveProductId =
    selectedProductId || preselectedProduct?.id || "hex-bolts";
  const effectiveSize =
    sizeDetail ||
    (preselectedDiameter ? `${preselectedDiameter} (specify length)` : "");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const productObj = isProductFamilyId(effectiveProductId)
      ? getProductFamilyById(effectiveProductId)
      : null;

    setSubmitted({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      productLabel: productObj ? productObj.name : "Custom Drawing Fastener",
      sizeDetail: effectiveSize.trim() || "To be confirmed",
      material,
      finish,
      quantity: quantity.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <Section
      id="enquiry"
      surface="canvas"
      spacing="lg"
      className="scroll-mt-20 border-t border-charcoal"
    >
      <Container className="space-y-8">
        {preselectedProduct && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-orange/45 bg-surface px-5 py-3.5 rounded-[2px]">
            <div className="space-y-0.5">
              <p className="inline-flex items-center gap-1.5 font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
                <span className="h-1.5 w-1.5 rounded-full bg-orange" aria-hidden="true" />
                Selected Product Context Preserved
              </p>
              <p className="font-body text-[0.875rem] text-charcoal">
                Preparing quotation request for{" "}
                <strong className="font-semibold">
                  {preselectedProduct.name}
                </strong>
                {preselectedDiameter ? (
                  <>
                    {" "}
                    · Nominal Diameter{" "}
                    <strong className="font-semibold tabular-nums">
                      {preselectedDiameter}
                    </strong>
                  </>
                ) : null}
                .
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <Link
                href={preselectedProduct.route}
                className="font-body text-[0.75rem] font-semibold text-charcoal underline underline-offset-4 hover:text-orange-text"
              >
                Return to {preselectedProduct.name}
              </Link>
              <Link
                href="/#enquiry"
                className="font-body text-[0.75rem] font-medium text-ink-secondary hover:text-charcoal"
              >
                Clear
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 5 Columns: Direct Contact & Catalogue Plant Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <Eyebrow tone="accent">06 / REQUEST A QUOTATION</Eyebrow>
              <Heading as="h2" variant="h2">
                Submit a standard RFQ or send engineering drawings.
              </Heading>
              <Text variant="body" tone="secondary">
                Confirm exact nominal diameters, lengths, thread systems,
                material grades, surface finishes, and delivery schedules with
                the Unipro Fasteners engineering desk.
              </Text>
            </div>

            <div className="border border-border-hairline bg-surface-subtle p-5 md:p-6 rounded-[2px] space-y-4">
              <p className="font-body text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                Direct Contact · Catalogue-Sourced Details
              </p>

              <div className="space-y-3 font-body text-[0.875rem] text-charcoal">
                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 text-orange-text shrink-0"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Quotes &amp; Inquiries</p>
                    <p className="text-ink-secondary tabular-nums">
                      +91 93236 18548 · +91 93236 18547
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 text-orange-text shrink-0"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Email</p>
                    <a
                      href="mailto:ufplalways@gmail.com"
                      className="text-ink-secondary underline underline-offset-4 hover:text-charcoal"
                    >
                      ufplalways@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 text-orange-text shrink-0"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Head Office &amp; Plant</p>
                    <p className="text-ink-secondary leading-5">
                      Gala 5 &amp; 6, Ambaji Industrial Estate, Patel Wadi,
                      Range Office, Vasai East, Maharashtra, 401208, IN
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Structured Industrial RFQ Panel */}
          <div className="lg:col-span-7 border border-border-strong bg-surface p-6 md:p-8 rounded-[2px]">
            {submitted ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3 border border-orange/40 bg-canvas px-4 py-3.5 rounded-[2px]">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 text-orange-text shrink-0"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="font-heading text-[1rem] font-semibold text-charcoal">
                      Quotation Summary Prepared
                    </h3>
                    <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                      Review your enquiry summary below. Backend email routing
                      is scheduled for integration; for immediate dispatch, send
                      this specification to{" "}
                      <a
                        href={`mailto:ufplalways@gmail.com?subject=${encodeURIComponent(`RFQ: ${submitted.productLabel} — ${submitted.company}`)}&body=${encodeURIComponent(`Name: ${submitted.name}\nCompany: ${submitted.company}\nPhone: ${submitted.phone}\nProduct: ${submitted.productLabel}\nSize/Length: ${submitted.sizeDetail}\nMaterial: ${submitted.material}\nSurface Finish: ${submitted.finish}\nQuantity: ${submitted.quantity}\nNotes: ${submitted.notes}`)}`}
                        className="font-semibold text-charcoal underline underline-offset-2"
                      >
                        ufplalways@gmail.com
                      </a>{" "}
                      or call +91 93236 18548.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-body text-[0.8125rem]">
                  <div className="border border-border-hairline bg-canvas/50 px-3.5 py-2.5 rounded-[2px]">
                    <dt className="text-ink-secondary text-[0.75rem]">Product</dt>
                    <dd className="font-semibold text-charcoal">
                      {submitted.productLabel}
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/50 px-3.5 py-2.5 rounded-[2px]">
                    <dt className="text-ink-secondary text-[0.75rem]">
                      Size / Length
                    </dt>
                    <dd className="font-semibold text-charcoal">
                      {submitted.sizeDetail}
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/50 px-3.5 py-2.5 rounded-[2px]">
                    <dt className="text-ink-secondary text-[0.75rem]">
                      Material Grade
                    </dt>
                    <dd className="font-semibold text-charcoal">
                      {submitted.material}
                    </dd>
                  </div>
                  <div className="border border-border-hairline bg-canvas/50 px-3.5 py-2.5 rounded-[2px]">
                    <dt className="text-ink-secondary text-[0.75rem]">
                      Surface Finish
                    </dt>
                    <dd className="font-semibold text-charcoal">
                      {submitted.finish}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="inline-flex min-h-[44px] items-center rounded-[2px] border border-charcoal bg-charcoal px-4 font-body text-[0.8125rem] font-semibold text-ink-on-dark hover:bg-charcoal/90 cursor-pointer"
                >
                  Edit Quotation Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-name"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Name *
                    </label>
                    <input
                      id="rfq-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-company"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Company Name *
                    </label>
                    <input
                      id="rfq-company"
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Organization / plant name"
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-email"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Email *
                    </label>
                    <input
                      id="rfq-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-phone"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Phone *
                    </label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-product"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Product Family *
                    </label>
                    <select
                      id="rfq-product"
                      value={effectiveProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    >
                      {PHASE_ONE_PRODUCT_FAMILIES.map((family) => (
                        <option key={family.id} value={family.id}>
                          {family.name}
                        </option>
                      ))}
                      <option value="custom-drawing">
                        Custom Drawing / Multi-Axis CNC Job
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-size"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Diameter &amp; Length *
                    </label>
                    <input
                      id="rfq-size"
                      type="text"
                      required
                      value={effectiveSize}
                      onChange={(e) => setSizeDetail(e.target.value)}
                      placeholder="e.g. M8 × 40 mm"
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                {/* Separated Material Grade & Surface Finish Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-material"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Base Material / Grade (Optional)
                    </label>
                    <select
                      id="rfq-material"
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    >
                      {MATERIAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-finish"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Surface Finish (Optional)
                    </label>
                    <select
                      id="rfq-finish"
                      value={finish}
                      onChange={(e) => setFinish(e.target.value)}
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    >
                      {FINISH_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-quantity"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Estimated Quantity *
                    </label>
                    <input
                      id="rfq-quantity"
                      type="text"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 10,000 pcs"
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rfq-notes"
                      className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                    >
                      Engineering Notes / Thread System
                    </label>
                    <input
                      id="rfq-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Thread form, drawing reference, point type..."
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                  Material grade, surface finish, and size/length availability
                  are confirmed per product upon technical review.
                </p>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-[2px] bg-orange px-6 font-body text-[0.9375rem] font-semibold text-charcoal transition-colors hover:bg-orange/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-charcoal focus-visible:outline-offset-2"
                >
                  Prepare Quotation Request
                </button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
