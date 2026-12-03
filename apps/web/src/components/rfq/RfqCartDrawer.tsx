"use client";

import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  Mail,
  MessageCircle,
  PackagePlus,
  Trash2,
  X,
} from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  OPEN_RFQ_DRAWER_EVENT,
  type QueuedEnquiryItem,
  clearQueuedEnquiryItems,
  getQueuedEnquiryItems,
  getQueuedEnquiryServerSnapshot,
  removeQueuedEnquiryItem,
  subscribeEnquiryBus,
  updateQueuedEnquiryItem,
} from "@/lib/enquiry-bus";
import { playConfigLatch, playMechanicalClick } from "@/lib/sound";

const WHATSAPP_NUMBER = "919323618548";

interface SubmittedDrawerReceipt {
  referenceId: string;
  deliveredViaEmail: boolean;
  name: string;
  company: string;
  email: string;
  phone: string;
  bomLines: string[];
  attachmentName: string | null;
  attachmentSizeKb: number | null;
  notes: string;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(", ");

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (node) => !node.hasAttribute("inert") && node.offsetParent !== null
  );
}

function formatLineLabel(item: QueuedEnquiryItem): string {
  const parts = [item.productLabel];
  const dim = [item.diameter, item.length].filter(Boolean).join(" × ");
  if (dim) parts.push(dim);
  if (item.material) parts.push(item.material);
  if (item.finish) parts.push(item.finish);
  if (item.quantity) parts.push(`Qty: ${item.quantity}`);
  return parts.join(" · ");
}

function buildReceiptText(receipt: SubmittedDrawerReceipt): string {
  return [
    `Unipro Fasteners RFQ BOM (${receipt.referenceId})`,
    `Name: ${receipt.name}`,
    `Company: ${receipt.company}`,
    `Email: ${receipt.email}`,
    `Phone: ${receipt.phone}`,
    receipt.bomLines.length > 0
      ? `Line Items:\n${receipt.bomLines.map((l, i) => `${i + 1}. ${l}`).join("\n")}`
      : "Line Items: Custom Drawing Enquiry",
    receipt.attachmentName
      ? `Attached Drawing: ${receipt.attachmentName} (${receipt.attachmentSizeKb} KB)`
      : null,
    receipt.notes ? `Notes: ${receipt.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Global slide-over RFQ Cart Drawer accessible via the persistent header
 * "Request a Quote (N)" button or inline configurator actions.
 */
export function RfqCartDrawer() {
  const { pause, resume } = useSmoothScroll();
  const items = useSyncExternalStore(
    subscribeEnquiryBus,
    getQueuedEnquiryItems,
    getQueuedEnquiryServerSnapshot
  );

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedDrawerReceipt | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const drawerRef = useRef<HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const closeDrawer = useCallback(() => {
    playMechanicalClick();
    setOpen(false);
    resume();
    window.requestAnimationFrame(() => previousFocusRef.current?.focus());
  }, [resume]);

  useEffect(() => {
    const onOpen = () => {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setOpen(true);
      pause();
    };
    window.addEventListener(OPEN_RFQ_DRAWER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_RFQ_DRAWER_EVENT, onOpen);
  }, [pause]);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      const node = drawerRef.current;
      if (!node) return;
      const focusables = getFocusableElements(node);
      focusables[0]?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const focusables = getFocusableElements(drawerRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeDrawer]);

  const acceptFile = (file: File | null) => {
    setSubmitError(null);
    if (!file) {
      setDrawingFile(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSubmitError("Drawing file exceeds the 10 MB upload limit.");
      return;
    }
    playConfigLatch();
    setDrawingFile(file);
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0] ?? null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingFile(false);
    acceptFile(event.dataTransfer.files?.[0] ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);
    playConfigLatch();

    const bomLines = items.map(formatLineLabel);
    const primaryItem = items[0];
    const productSummary =
      items.length > 1
        ? `${primaryItem.productLabel} (+${items.length - 1} more items)`
        : primaryItem
          ? primaryItem.productLabel
          : "Custom CAD / Drawing RFQ";
    const sizeSummary = primaryItem
      ? [primaryItem.diameter, primaryItem.length].filter(Boolean).join(" × ") ||
        "See BOM notes"
      : "Per attached CAD drawing";
    const materialSummary = primaryItem?.material ?? "Per BOM / Drawing";
    const finishSummary = primaryItem?.finish ?? "Per BOM / Drawing";
    const qtySummary =
      items.length > 1
        ? items.map((i) => `${i.productLabel}: ${i.quantity || "TBD"}`).join("; ")
        : primaryItem?.quantity || "Per quotation review";

    const fullNotes = [
      notes.trim(),
      bomLines.length > 0
        ? `Multi-Item BOM (${bomLines.length}):\n${bomLines
            .map((l, idx) => `${idx + 1}. ${l}`)
            .join("\n")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("company", company.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("productLabel", productSummary);
      formData.append("sizeDetail", sizeSummary);
      formData.append("material", materialSummary);
      formData.append("finish", finishSummary);
      formData.append("quantity", qtySummary);
      formData.append("notes", fullNotes);
      if (drawingFile) {
        formData.append("drawing", drawingFile);
      }

      const res = await fetch("/api/rfq", { method: "POST", body: formData });
      const payload = (await res.json()) as {
        error?: string;
        referenceId?: string;
        deliveredViaEmail?: boolean;
        attachmentName?: string | null;
        attachmentSizeKb?: number | null;
      };

      if (!res.ok || !payload.referenceId) {
        setSubmitError(
          payload.error ||
            "Could not process RFQ submission. Please check required fields."
        );
        setIsSubmitting(false);
        return;
      }

      setReceipt({
        referenceId: payload.referenceId,
        deliveredViaEmail: Boolean(payload.deliveredViaEmail),
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        bomLines,
        attachmentName: payload.attachmentName ?? null,
        attachmentSizeKb: payload.attachmentSizeKb ?? null,
        notes: notes.trim(),
      });
    } catch {
      setSubmitError(
        "Network interruption while submitting RFQ. Please retry or send directly via WhatsApp."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-slot="rfq-drawer-host"
      data-state={open ? "open" : "closed"}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-200",
        open
          ? "visible opacity-100 pointer-events-auto"
          : "invisible opacity-0 pointer-events-none"
      )}
    >
      {/* Backdrop Scrim */}
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className="absolute inset-0 bg-charcoal/55"
      />

      {/* Slide-over RFQ Cart Drawer */}
      <aside
        ref={drawerRef}
        id="unipro-rfq-drawer"
        data-state={open ? "open" : "closed"}
        role="dialog"
        aria-modal="true"
        aria-label="RFQ Bill of Materials Drawer"
        data-lenis-prevent
        className={cn(
          "unipro-assist-drawer absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col border-l-2 border-charcoal bg-canvas text-charcoal shadow-[-16px_0_48px_rgba(14,15,16,0.28)]",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Top Charcoal Header */}
        <header className="flex items-center justify-between gap-3 border-b-2 border-charcoal bg-charcoal px-5 py-4 text-ink-on-dark">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-steel">
                QUOTATION CART · VASAI EAST PLANT
              </span>
            </div>
            <h2 className="font-heading text-[1.0625rem] font-bold text-ink-on-dark tabular-nums">
              RFQ Bill of Materials ({items.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close RFQ Bill of Materials drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#474943] bg-[#191A18] text-ink-on-dark transition-colors hover:border-orange hover:text-orange-on-dark cursor-pointer focus-visible:outline-2 focus-visible:outline-orange"
          >
            <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Cart Body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-6"
        >
          {receipt ? (
            <div className="space-y-5 rounded-[2px] border-2 border-charcoal bg-surface p-5 unipro-panel-in">
              <div className="flex items-start gap-3 border-b border-border-hairline pb-4">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 text-orange-text shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-[1rem] font-bold text-charcoal">
                      {receipt.deliveredViaEmail
                        ? "RFQ BOM Dispatched"
                        : "RFQ BOM Reference Ready"}
                    </h3>
                    <span className="rounded-[2px] bg-charcoal px-2 py-0.5 font-mono text-[0.75rem] font-semibold text-ink-on-dark tabular-nums">
                      {receipt.referenceId}
                    </span>
                  </div>
                  <p className="font-body text-[0.8125rem] leading-5 text-ink-secondary">
                    Send your compiled BOM immediately via WhatsApp or Email, or
                    call +91 93236 18548.
                  </p>
                </div>
              </div>

              {receipt.bomLines.length > 0 && (
                <ul className="space-y-2 text-[0.8125rem] font-body">
                  {receipt.bomLines.map((line, i) => (
                    <li
                      key={`${line}-${i}`}
                      className="rounded-[2px] border border-border-hairline bg-canvas/60 px-3 py-2 text-charcoal tabular-nums"
                    >
                      <span className="font-mono text-[0.75rem] font-semibold text-orange-text mr-2">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {line}
                    </li>
                  ))}
                </ul>
              )}

              {receipt.attachmentName && (
                <p className="rounded-[2px] border border-border-hairline bg-canvas px-3 py-2 font-body text-[0.8125rem] font-semibold text-charcoal">
                  Drawing Attached: {receipt.attachmentName} ({receipt.attachmentSizeKb} KB)
                </p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    buildReceiptText(receipt)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-orange bg-orange px-4 font-body text-[0.8125rem] font-semibold text-charcoal hover:bg-orange-hover"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>
                <a
                  href={`mailto:ufplalways@gmail.com?subject=${encodeURIComponent(
                    `[${receipt.referenceId}] Fastener RFQ BOM — ${receipt.company}`
                  )}&body=${encodeURIComponent(buildReceiptText(receipt))}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-charcoal bg-charcoal px-4 font-body text-[0.8125rem] font-semibold text-ink-on-dark hover:bg-charcoal/90"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  <span>Open Email Draft</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    playMechanicalClick();
                    void navigator.clipboard
                      ?.writeText(buildReceiptText(receipt))
                      .then(() => {
                        setCopiedReceipt(true);
                        window.setTimeout(() => setCopiedReceipt(false), 1800);
                      });
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-border-strong bg-surface px-3.5 font-body text-[0.8125rem] font-semibold text-charcoal hover:border-charcoal cursor-pointer"
                >
                  {copiedReceipt ? (
                    <Check className="h-4 w-4 text-orange-text" strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-ink-secondary" strokeWidth={1.7} aria-hidden="true" />
                  )}
                  <span>{copiedReceipt ? "Copied" : "Copy BOM"}</span>
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="font-body text-[0.8125rem] font-semibold text-ink-secondary hover:text-charcoal cursor-pointer"
                >
                  Edit RFQ Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearQueuedEnquiryItems();
                    setReceipt(null);
                    closeDrawer();
                  }}
                  className="font-body text-[0.8125rem] font-semibold text-orange-text hover:underline cursor-pointer"
                >
                  Clear Cart &amp; Close
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Configured Line Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-charcoal">
                    01 / CONFIGURED FASTENER LINE ITEMS
                  </span>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playMechanicalClick();
                        clearQueuedEnquiryItems();
                      }}
                      className="font-body text-[0.75rem] font-semibold text-ink-secondary hover:text-charcoal cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {items.length > 0 ? (
                  <ul className="space-y-2.5">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-[2px] border border-border-strong bg-surface p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-heading text-[0.9375rem] font-bold text-charcoal">
                              {item.productLabel}
                              {item.diameter || item.length ? (
                                <span className="ml-2 font-mono text-[0.8125rem] text-orange-text tabular-nums">
                                  {[item.diameter, item.length]
                                    .filter(Boolean)
                                    .join(" × ")}
                                </span>
                              ) : null}
                            </p>
                            <p className="font-body text-[0.75rem] text-ink-secondary">
                              {[item.material, item.finish]
                                .filter(Boolean)
                                .join(" · ") || "Grade & finish on quotation review"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              playMechanicalClick();
                              removeQueuedEnquiryItem(item.id);
                            }}
                            aria-label={`Remove ${item.productLabel} from RFQ list`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-border-hairline text-ink-secondary hover:border-charcoal hover:text-charcoal cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 border-t border-border-hairline pt-2">
                          <label
                            htmlFor={`bom-qty-${item.id}`}
                            className="font-body text-[0.75rem] font-semibold text-ink-secondary shrink-0"
                          >
                            Qty:
                          </label>
                          <input
                            id={`bom-qty-${item.id}`}
                            type="text"
                            value={item.quantity ?? ""}
                            placeholder="e.g. 5,000 pcs"
                            onChange={(e) =>
                              updateQueuedEnquiryItem(item.id, {
                                quantity: e.target.value,
                              })
                            }
                            className="h-8 w-full rounded-[2px] border border-border-hairline bg-canvas/50 px-2.5 font-body text-[0.8125rem] text-charcoal tabular-nums focus:border-charcoal focus:bg-surface focus:outline-1 focus:outline-orange"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-[2px] border border-dashed border-border-strong bg-surface/60 p-4 text-center space-y-2">
                    <PackagePlus
                      className="mx-auto h-5 w-5 text-orange-text"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <p className="font-body text-[0.8125rem] font-semibold text-charcoal">
                      No standard line items queued yet
                    </p>
                    <p className="font-body text-[0.75rem] text-ink-secondary">
                      Use the Command Center configurator to add items, or attach a custom CAD drawing below.
                    </p>
                  </div>
                )}
              </div>

              {/* Custom Drawing Drag & Drop Dropzone */}
              <div className="space-y-2">
                <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-charcoal">
                  02 / CUSTOM ENGINEERING DRAWING (OPTIONAL)
                </span>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "rounded-[2px] border-2 border-dashed p-4 transition-colors",
                    isDraggingFile
                      ? "border-orange bg-orange-tint"
                      : "border-border-strong bg-surface"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileUp
                        className="h-4 w-4 text-orange-text shrink-0"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      {drawingFile ? (
                        <span className="truncate font-body text-[0.8125rem] font-semibold text-charcoal">
                          {drawingFile.name} (
                          {Math.max(1, Math.round(drawingFile.size / 1024))} KB)
                        </span>
                      ) : (
                        <span className="font-body text-[0.8125rem] text-ink-secondary">
                          Drop .PDF, .STEP, .DXF, .DWG (Max 10 MB)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        id="drawer-rfq-drawing"
                        type="file"
                        accept=".pdf,.dwg,.dxf,.step,.stp,.igs,.iges,.png,.jpg,.jpeg"
                        onChange={handleFileInputChange}
                        className="sr-only"
                      />
                      <label
                        htmlFor="drawer-rfq-drawing"
                        className="inline-flex min-h-[36px] items-center rounded-[2px] border border-charcoal bg-canvas px-3 font-body text-[0.75rem] font-semibold text-charcoal hover:bg-surface-subtle cursor-pointer"
                      >
                        {drawingFile ? "Replace" : "Browse CAD/PDF"}
                      </label>
                      {drawingFile && (
                        <button
                          type="button"
                          onClick={() => {
                            setDrawingFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          aria-label="Remove attached drawing file"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border-hairline text-ink-secondary hover:text-charcoal cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Fields Form */}
              <form
                id="rfq-drawer-form"
                onSubmit={handleSubmit}
                className="space-y-3.5 border-t border-border-hairline pt-4"
              >
                <span className="block font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-charcoal">
                  03 / BUYER &amp; PLANT CONTACT DETAILS
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="drawer-rfq-name"
                      className="block font-body text-[0.75rem] font-semibold text-charcoal"
                    >
                      Name *
                    </label>
                    <input
                      id="drawer-rfq-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-surface px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="drawer-rfq-company"
                      className="block font-body text-[0.75rem] font-semibold text-charcoal"
                    >
                      Company *
                    </label>
                    <input
                      id="drawer-rfq-company"
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Organization"
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-surface px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="drawer-rfq-email"
                      className="block font-body text-[0.75rem] font-semibold text-charcoal"
                    >
                      Work Email *
                    </label>
                    <input
                      id="drawer-rfq-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-surface px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="drawer-rfq-phone"
                      className="block font-body text-[0.75rem] font-semibold text-charcoal"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="drawer-rfq-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="h-10 w-full rounded-[2px] border border-border-strong bg-surface px-3 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="drawer-rfq-notes"
                    className="block font-body text-[0.75rem] font-semibold text-charcoal"
                  >
                    Tolerances / Delivery / Special Notes
                  </label>
                  <textarea
                    id="drawer-rfq-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ISO/DIN standard tolerances, thread class, testing requirements..."
                    className="w-full rounded-[2px] border border-border-strong bg-surface px-3 py-2 font-body text-[0.875rem] text-charcoal focus:border-charcoal focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
                  />
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-[2px] border border-orange bg-surface px-3 py-2 font-body text-[0.8125rem] font-semibold text-orange-text"
                  >
                    {submitError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  showArrow
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting
                    ? "Generating RFQ Reference..."
                    : "Submit RFQ & Export Summary"}
                </Button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
