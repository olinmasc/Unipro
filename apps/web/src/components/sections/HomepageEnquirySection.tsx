"use client";

import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  FileUp,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import {
  ENQUIRY_SYNC_EVENT,
  type QueuedEnquiryItem,
  clearQueuedEnquiryItems,
  getQueuedEnquiryItems,
  removeQueuedEnquiryItem,
} from "@/lib/enquiry-bus";
import { playConfigLatch, playMechanicalClick } from "@/lib/sound";
import {
  Button,
  Container,
  Eyebrow,
  Heading,
  ScrollReveal,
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
  referenceId: string;
  deliveredViaEmail: boolean;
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
  attachmentName: string | null;
  attachmentSizeKb: number | null;
}

const WHATSAPP_NUMBER = "919323618548";

function buildRfqPlainText(summary: SubmittedQuotationSummary): string {
  return [
    `Unipro Fasteners RFQ (${summary.referenceId})`,
    `Name: ${summary.name}`,
    `Company: ${summary.company}`,
    `Email: ${summary.email}`,
    `Phone: ${summary.phone}`,
    `Product: ${summary.productLabel}`,
    `Size / Length: ${summary.sizeDetail}`,
    `Material Grade: ${summary.material}`,
    `Surface Finish: ${summary.finish}`,
    `Estimated Quantity: ${summary.quantity}`,
    summary.attachmentName
      ? `Drawing Reference: ${summary.attachmentName} (${summary.attachmentSizeKb} KB)`
      : null,
    summary.notes ? `Notes: ${summary.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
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
  const [queuedItems, setQueuedItems] = useState<QueuedEnquiryItem[]>([]);
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => setQueuedItems(getQueuedEnquiryItems());
    sync();
    window.addEventListener(ENQUIRY_SYNC_EVENT, sync);
    return () => window.removeEventListener(ENQUIRY_SYNC_EVENT, sync);
  }, []);

  const latestQueuedItem = queuedItems[queuedItems.length - 1] ?? null;

  const effectiveProductId =
    selectedProductId ||
    preselectedProduct?.id ||
    latestQueuedItem?.productId ||
    "hex-bolts";
  const effectiveSize =
    sizeDetail ||
    (preselectedDiameter
      ? `${preselectedDiameter} (specify length)`
      : latestQueuedItem?.diameter
        ? `${latestQueuedItem.diameter} (specify length)`
        : "");

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSubmitError(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setDrawingFile(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSubmitError("Drawing file exceeds the 10 MB upload limit.");
      event.target.value = "";
      return;
    }
    playConfigLatch();
    setDrawingFile(file);
  };

  const handleClearFile = () => {
    playMechanicalClick();
    setDrawingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);
    playConfigLatch();

    const productObj = isProductFamilyId(effectiveProductId)
      ? getProductFamilyById(effectiveProductId)
      : null;

    const queuedSummary = queuedItems
      .map(
        (item) =>
          `${item.productLabel}${item.diameter ? ` (${item.diameter})` : ""}`
      )
      .join(", ");
    const combinedNotes = [
      notes.trim(),
      queuedSummary ? `Unipro Assist RFQ List: ${queuedSummary}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const productLabel = productObj
      ? productObj.name
      : "Custom Drawing Fastener";
    const resolvedSize = effectiveSize.trim() || "To be confirmed";

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("company", company.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("productLabel", productLabel);
      formData.append("sizeDetail", resolvedSize);
      formData.append("material", material);
      formData.append("finish", finish);
      formData.append("quantity", quantity.trim());
      formData.append("notes", combinedNotes);
      if (drawingFile) {
        formData.append("drawing", drawingFile);
      }

      const response = await fetch("/api/rfq", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        referenceId?: string;
        deliveredViaEmail?: boolean;
        attachmentName?: string | null;
        attachmentSizeKb?: number | null;
      };

      if (!response.ok || !payload.referenceId) {
        setSubmitError(
          payload.error ||
            "Could not prepare quotation request. Please check your details and try again."
        );
        setIsSubmitting(false);
        return;
      }

      setSubmitted({
        referenceId: payload.referenceId,
        deliveredViaEmail: Boolean(payload.deliveredViaEmail),
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        productLabel,
        sizeDetail: resolvedSize,
        material,
        finish,
        quantity: quantity.trim(),
        notes: combinedNotes,
        attachmentName: payload.attachmentName ?? null,
        attachmentSizeKb: payload.attachmentSizeKb ?? null,
      });
    } catch {
      setSubmitError(
        "Network error while submitting quotation. Please retry or contact +91 93236 18548."
      );
    } finally {
      setIsSubmitting(false);
    }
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
              <p className="inline-flex items-center gap-1.5 font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-text">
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
          <ScrollReveal variant="headline" className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <Eyebrow tone="accent">06 / REQUEST A QUOTATION</Eyebrow>
              <Heading as="h2" variant="h2">
                Submit a standard RFQ or send engineering drawings.
              </Heading>
              <Text variant="body" tone="secondary" className="max-w-[54ch]">
                Confirm exact nominal diameters, lengths, thread systems,
                material grades, surface finishes, and delivery schedules with
                the Unipro Fasteners engineering desk.
              </Text>
            </div>

            <div className="border-t border-charcoal border-l-2 border-l-orange bg-surface-subtle/50 pl-5 pr-4 py-4 space-y-4">
              <p className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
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

              <div className="pt-4 border-t border-border-hairline flex flex-col sm:flex-row lg:flex-col gap-2.5">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Hello Unipro Fasteners Engineering Desk, I would like to discuss a fastener quotation."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playMechanicalClick()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] border border-charcoal bg-charcoal px-4 font-body text-[0.8125rem] font-semibold text-ink-on-dark unipro-press transition-colors hover:border-orange hover:bg-[#191A18] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <MessageCircle className="h-4 w-4 text-orange-on-dark shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  <span>WhatsApp Engineering Desk</span>
                </a>

                <a
                  href="/downloads/unipro-fasteners-catalogue.pdf"
                  download="Unipro-Fasteners-Catalogue.pdf"
                  onClick={() => playMechanicalClick()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] border border-border-strong bg-canvas px-4 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press transition-colors hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <FileDown className="h-4 w-4 text-orange-text shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  <span>Download Catalogue PDF (1.6 MB)</span>
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Right 7 Columns: Structured Industrial RFQ Panel */}
          <div className="lg:col-span-7 border border-border-strong bg-surface p-6 md:p-8 rounded-[2px]">
            {submitted ? (
              <div className="space-y-5 unipro-panel-in">
                <div className="flex items-start gap-3 border border-orange/40 bg-canvas px-4 py-3.5 rounded-[2px]">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 text-orange-text shrink-0"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-[1rem] font-semibold text-charcoal">
                        {submitted.deliveredViaEmail
                          ? "Quotation Request Dispatched"
                          : "Quotation Reference Prepared"}
                      </h3>
                      <span className="rounded-[2px] border border-charcoal bg-charcoal px-2 py-0.5 font-mono text-[0.75rem] font-semibold text-ink-on-dark tabular-nums">
                        {submitted.referenceId}
                      </span>
                    </div>
                    <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                      {submitted.deliveredViaEmail
                        ? "Your specification has been logged and emailed to Unipro Engineering. You may also share this reference immediately via WhatsApp or Email."
                        : "Your RFQ reference is ready. Send it immediately via WhatsApp or Email below, or call +91 93236 18548."}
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
                  {submitted.attachmentName && (
                    <div className="sm:col-span-2 border border-border-hairline bg-canvas/50 px-3.5 py-2.5 rounded-[2px]">
                      <dt className="text-ink-secondary text-[0.75rem]">
                        Engineering Drawing Attached
                      </dt>
                      <dd className="font-semibold text-charcoal">
                        {submitted.attachmentName} ({submitted.attachmentSizeKb} KB)
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      buildRfqPlainText(submitted)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-orange bg-orange px-4 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press hover:bg-orange-hover"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:ufplalways@gmail.com?subject=${encodeURIComponent(
                      `[${submitted.referenceId}] RFQ: ${submitted.productLabel} — ${submitted.company}`
                    )}&body=${encodeURIComponent(buildRfqPlainText(submitted))}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-charcoal bg-charcoal px-4 font-body text-[0.8125rem] font-semibold text-ink-on-dark unipro-press hover:bg-charcoal/90"
                  >
                    <Mail className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span>Open Email Draft</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalClick();
                      void navigator.clipboard
                        ?.writeText(buildRfqPlainText(submitted))
                        .then(() => {
                          setCopiedSummary(true);
                          window.setTimeout(() => setCopiedSummary(false), 1800);
                        });
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-border-strong bg-canvas px-3.5 font-body text-[0.8125rem] font-semibold text-charcoal hover:border-charcoal cursor-pointer"
                  >
                    {copiedSummary ? (
                      <Check className="h-4 w-4 text-orange-text" strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 text-ink-secondary" strokeWidth={1.7} aria-hidden="true" />
                    )}
                    <span>{copiedSummary ? "Copied Summary" : "Copy Summary"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="inline-flex min-h-[44px] items-center rounded-[2px] px-3 font-body text-[0.8125rem] font-semibold text-ink-secondary hover:text-charcoal cursor-pointer"
                  >
                    Edit Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {queuedItems.length > 0 && (
                  <div className="rounded-[2px] border border-orange/45 bg-canvas px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-text">
                        Unipro Assist RFQ Queue ({queuedItems.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playMechanicalClick();
                          setQueuedItems(clearQueuedEnquiryItems());
                        }}
                        className="font-body text-[0.75rem] font-medium text-ink-secondary hover:text-charcoal cursor-pointer"
                      >
                        Clear queue
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {queuedItems.map((item) => (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-1 rounded-[2px] border border-border-strong bg-surface px-2.5 py-1 font-body text-[0.75rem] text-charcoal"
                        >
                          <span className="font-semibold">
                            {item.productLabel}
                            {item.diameter ? ` · ${item.diameter}` : ""}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${item.productLabel} from enquiry queue`}
                            onClick={() => {
                              playMechanicalClick();
                              setQueuedItems(removeQueuedEnquiryItem(item.id));
                            }}
                            className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] text-ink-secondary hover:text-charcoal cursor-pointer"
                          >
                            <X className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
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
                      className="h-11 w-full rounded-[2px] border border-border-strong bg-canvas/40 px-3.5 font-body text-[0.875rem] text-charcoal placeholder:text-[#575953] focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                {/* Optional Engineering Drawing Upload */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="rfq-drawing"
                    className="block font-body text-[0.8125rem] font-semibold text-charcoal"
                  >
                    Attach Engineering Drawing (Optional · PDF, DWG, DXF, STEP, PNG/JPG · Max 10 MB)
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-dashed border-border-strong bg-canvas/50 px-3.5 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileUp
                        className="h-4 w-4 text-orange-text shrink-0"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      {drawingFile ? (
                        <span className="truncate font-body text-[0.8125rem] font-semibold text-charcoal">
                          {drawingFile.name}{" "}
                          <span className="font-normal text-ink-secondary tabular-nums">
                            ({Math.max(1, Math.round(drawingFile.size / 1024))} KB)
                          </span>
                        </span>
                      ) : (
                        <span className="font-body text-[0.8125rem] text-ink-secondary">
                          Upload custom part drawing or CAD reference for review
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        ref={fileInputRef}
                        id="rfq-drawing"
                        type="file"
                        accept=".pdf,.dwg,.dxf,.step,.stp,.igs,.iges,.png,.jpg,.jpeg"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                      <label
                        htmlFor="rfq-drawing"
                        className="inline-flex min-h-[36px] items-center rounded-[2px] border border-charcoal bg-surface px-3 font-body text-[0.75rem] font-semibold text-charcoal transition-colors hover:bg-surface-subtle cursor-pointer"
                      >
                        {drawingFile ? "Replace File" : "Choose File"}
                      </label>
                      {drawingFile && (
                        <button
                          type="button"
                          onClick={handleClearFile}
                          aria-label="Remove attached engineering drawing"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border-hairline bg-surface text-ink-secondary hover:border-charcoal hover:text-charcoal cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-[2px] border border-orange bg-canvas px-3.5 py-2.5 font-body text-[0.8125rem] font-semibold text-orange-text"
                  >
                    {submitError}
                  </p>
                )}

                <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
                  Material grade, surface finish, and size/length availability
                  are confirmed per product upon technical review.
                </p>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  showArrow
                  magnetic
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting
                    ? "Preparing Quotation..."
                    : "Submit Quotation Request"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
