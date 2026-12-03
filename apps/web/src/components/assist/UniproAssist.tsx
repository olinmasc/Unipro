"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Check,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { cn } from "@/lib/cn";
import {
  ENQUIRY_SYNC_EVENT,
  type QueuedEnquiryItem,
  addQueuedEnquiryItem,
  getQueuedEnquiryItems,
  removeQueuedEnquiryItem,
} from "@/lib/enquiry-bus";
import { playConfigLatch, playMechanicalClick } from "@/lib/sound";
import {
  answerWithDeterministicEngine,
  type AssistAction,
  type AssistResponse,
} from "@/lib/unipro-assist-engine";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  note?: string;
  actions?: AssistAction[];
  mode?: "deterministic" | "gemini";
}

const INITIAL_QUICK_REPLIES = [
  "Hex vs Allen vs CSK",
  "Hex Bolt M12",
  "Button Head M14",
  "Materials & finishes",
  "Contact Vasai plant",
];

const INITIAL_ASSISTANT_TURN: ChatTurn = {
  id: "assist-welcome",
  role: "assistant",
  text: "Unipro Assist answers strictly from Unipro Fasteners standard metric specification tables, plant capabilities, and Vasai East contact records. Select a topic below or ask about any fastener family, diameter, material, or finish.",
  note: "Standard Metric Series (ISO / DIN Compliant) · Custom tolerances & lengths confirmed on RFQ.",
  actions: [
    { type: "link", label: "Browse All 8 Products", href: "/products" },
    { type: "link", label: "Open Quotation Desk", href: "/contact" },
  ],
  mode: "deterministic",
};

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

/**
 * Floating industrial launcher + slide-in engineering assistant drawer.
 * Uses the grounded deterministic engine by default and optionally upgrades
 * phrasing via /api/assist when server-side GEMINI_API_KEY is configured.
 */
export function UniproAssist() {
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo } = useSmoothScroll();

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_ASSISTANT_TURN]);
  const [quickReplies, setQuickReplies] = useState<string[]>(
    INITIAL_QUICK_REPLIES
  );
  const [queuedItems, setQueuedItems] = useState<QueuedEnquiryItem[]>([]);
  const [recentlyQueuedKey, setRecentlyQueuedKey] = useState<string | null>(
    null
  );

  const launcherRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncQueue = () => {
      setQueuedItems(getQueuedEnquiryItems());
    };
    syncQueue();
    window.addEventListener(ENQUIRY_SYNC_EVENT, syncQueue);
    return () => window.removeEventListener(ENQUIRY_SYNC_EVENT, syncQueue);
  }, []);

  useEffect(() => {
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playMechanicalClick();
        setOpen(false);
        window.requestAnimationFrame(() => launcherRef.current?.focus());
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
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [turns, isSending, open]);

  const openDrawer = () => {
    playMechanicalClick();
    setOpen(true);
  };

  const closeDrawer = () => {
    playMechanicalClick();
    setOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const submitQuery = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean || isSending) return;

      playMechanicalClick();
      setInputValue("");
      const userTurn: ChatTurn = {
        id: `user-${Date.now()}`,
        role: "user",
        text: clean,
      };
      setTurns((prev) => [...prev, userTurn]);
      setIsSending(true);

      let resolved: AssistResponse | null = null;
      try {
        const res = await fetch("/api/assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: clean }),
        });
        if (res.ok) {
          resolved = (await res.json()) as AssistResponse;
        }
      } catch {
        // Offline or network interruption falls back seamlessly to local deterministic engine
      }

      if (!resolved) {
        resolved = answerWithDeterministicEngine(clean);
      }

      setTurns((prev) => [
        ...prev,
        {
          id: resolved.id,
          role: "assistant",
          text: resolved.reply,
          note: resolved.note,
          actions: resolved.actions,
          mode: resolved.mode,
        },
      ]);
      if (resolved.quickReplies.length > 0) {
        setQuickReplies(resolved.quickReplies);
      }
      setIsSending(false);
    },
    [isSending]
  );

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuery(inputValue);
  };

  const handleQueueAction = (action: AssistAction) => {
    if (!action.productId) return;
    playConfigLatch();
    const updated = addQueuedEnquiryItem({
      productId: action.productId,
      productLabel: action.productLabel ?? action.productId,
      diameter: action.diameter,
      note: action.note,
    });
    setQueuedItems(updated);
    const key = `${action.productId}-${action.diameter ?? ""}`;
    setRecentlyQueuedKey(key);
    window.setTimeout(() => {
      setRecentlyQueuedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleNavigate = (href: string) => {
    playMechanicalClick();
    setOpen(false);

    if (pathname === "/" && href.startsWith("/#")) {
      const targetId = href.slice(1);
      window.history.replaceState(null, "", href);
      scrollTo(targetId, { duration: 0.65 });
      return;
    }

    router.push(href);
  };

  const latestQueuedItem = queuedItems[queuedItems.length - 1];
  const queuedDeskHref = latestQueuedItem
    ? `/?product=${encodeURIComponent(latestQueuedItem.productId)}${
        latestQueuedItem.diameter
          ? `&diameter=${encodeURIComponent(latestQueuedItem.diameter)}`
          : ""
      }#enquiry`
    : "/#enquiry";

  return (
    <>
      {/* Floating Industrial Launcher */}
      <div
        className={cn(
          "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 transition-opacity duration-150",
          open ? "pointer-events-none opacity-0" : "opacity-100"
        )}
      >
        <button
          ref={launcherRef}
          type="button"
          data-slot="assist-launcher"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="unipro-assist-drawer"
          onClick={openDrawer}
          className="inline-flex min-h-[46px] items-center gap-2.5 rounded-[2px] border-2 border-charcoal bg-charcoal px-4 py-2.5 font-body text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-ink-on-dark shadow-[0_10px_28px_rgba(14,15,16,0.2)] unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-orange hover:bg-[#191A18] cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-orange shrink-0"
          />
          <MessageSquare
            className="h-4 w-4 text-ink-on-dark shrink-0"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <span>Unipro Assist</span>
          {queuedItems.length > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] bg-orange px-1.5 font-mono text-[0.6875rem] font-bold text-charcoal tabular-nums">
              {queuedItems.length}
            </span>
          )}
        </button>
      </div>

      {/* Slide-in Engineering Assistant Drawer */}
      <aside
        ref={drawerRef}
        id="unipro-assist-drawer"
        data-slot="assist-panel"
        data-state={open ? "open" : "closed"}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Unipro Assist Catalogue Assistant"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "unipro-assist-drawer fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 flex w-[calc(100vw-1.5rem)] sm:w-[420px] max-w-[440px] h-[min(610px,calc(100dvh-1.5rem))] flex-col rounded-[2px] border-2 border-charcoal bg-canvas text-charcoal shadow-[0_20px_54px_rgba(14,15,16,0.26)]",
          open
            ? "visible translate-y-0 opacity-100 pointer-events-auto"
            : "invisible translate-y-3 opacity-0 pointer-events-none"
        )}
      >
        {/* Top Charcoal Title Bar */}
        <header className="flex items-center justify-between gap-3 border-b-2 border-charcoal bg-charcoal px-4 py-3 text-ink-on-dark">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-orange shrink-0"
              />
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-steel">
                ENGINEERING DESK · CATALOGUE
              </span>
            </div>
            <h2 className="font-heading text-[1rem] font-bold tracking-tight text-ink-on-dark">
              Unipro Assist
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Unipro Assist panel"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[#474943] bg-[#191A18] text-ink-on-dark transition-colors hover:border-orange hover:text-orange-on-dark cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        {/* Queued Enquiry Basket Banner */}
        {queuedItems.length > 0 && (
          <div className="border-b border-border-strong bg-surface px-4 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-charcoal tabular-nums">
                Queued for RFQ ({queuedItems.length})
              </span>
              <button
                type="button"
                onClick={() => handleNavigate(queuedDeskHref)}
                className="inline-flex items-center gap-1 font-body text-[0.75rem] font-semibold text-orange-text hover:underline cursor-pointer"
              >
                <span>Open Quotation Desk</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {queuedItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-border-strong bg-canvas px-2 py-0.5 font-body text-[0.75rem] text-charcoal"
                >
                  <span className="font-semibold">
                    {item.productLabel}
                    {item.diameter ? ` (${item.diameter})` : ""}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.productLabel} from queued enquiry`}
                    onClick={() => {
                      playMechanicalClick();
                      setQueuedItems(removeQueuedEnquiryItem(item.id));
                    }}
                    className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-[2px] text-ink-secondary hover:bg-surface-subtle hover:text-charcoal cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Transcript Log */}
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation history"
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-3.5"
        >
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={cn(
                "flex flex-col",
                turn.role === "user" ? "items-end" : "items-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[92%] rounded-[2px] px-3.5 py-2.5 text-[0.8125rem] leading-5",
                  turn.role === "user"
                    ? "border border-charcoal bg-charcoal text-ink-on-dark"
                    : "border border-border-hairline border-l-2 border-l-orange bg-surface text-charcoal"
                )}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.06em]",
                      turn.role === "user" ? "text-steel" : "text-orange-text"
                    )}
                  >
                    {turn.role === "user" ? "You" : "Unipro Assist"}
                  </span>
                  {turn.mode === "gemini" && (
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-ink-muted">
                      AI + Catalogue
                    </span>
                  )}
                </div>

                <p className="font-body whitespace-pre-line">{turn.text}</p>

                {turn.note && (
                  <p className="mt-2 border-t border-border-hairline pt-1.5 font-body text-[0.75rem] leading-4 text-ink-secondary">
                    {turn.note}
                  </p>
                )}

                {turn.actions && turn.actions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {turn.actions.map((action, idx) => {
                      if (action.type === "enquiry" && action.productId) {
                        const key = `${action.productId}-${action.diameter ?? ""}`;
                        const isJustQueued = recentlyQueuedKey === key;
                        return (
                          <button
                            key={`${turn.id}-enq-${idx}`}
                            type="button"
                            onClick={() => handleQueueAction(action)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-orange bg-orange px-2.5 py-1 font-body text-[0.75rem] font-semibold text-charcoal transition-colors hover:bg-orange-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-charcoal focus-visible:outline-offset-1"
                          >
                            {isJustQueued ? (
                              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                            )}
                            <span>{isJustQueued ? "Queued for RFQ" : action.label}</span>
                          </button>
                        );
                      }

                      if (action.type === "link" && action.href) {
                        const href = action.href;
                        return (
                          <Link
                            key={`${turn.id}-link-${idx}`}
                            href={href}
                            onClick={(event) => {
                              event.preventDefault();
                              handleNavigate(href);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-[2px] border border-border-strong bg-canvas px-2.5 py-1 font-body text-[0.75rem] font-semibold text-charcoal transition-colors hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-1"
                          >
                            <span>{action.label}</span>
                            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                          </Link>
                        );
                      }

                      return null;
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex items-start">
              <div className="rounded-[2px] border border-border-hairline border-l-2 border-l-orange bg-surface px-3.5 py-2.5 text-[0.8125rem] text-ink-secondary">
                Checking verified catalogue records...
              </div>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>

        {/* Quick Reply Rail */}
        <div
          aria-label="Suggested engineering questions"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-border-hairline bg-surface px-4 py-2"
        >
          {quickReplies.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void submitQuery(prompt)}
              className="inline-flex min-h-[34px] shrink-0 items-center rounded-[2px] border border-border-hairline bg-canvas px-2.5 py-1 font-body text-[0.75rem] font-medium text-charcoal transition-colors hover:border-charcoal hover:bg-surface-subtle cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-1"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Query Form */}
        <form
          onSubmit={handleFormSubmit}
          className="flex items-center gap-2 border-t border-border-strong bg-surface px-3.5 py-2.5"
        >
          <label htmlFor="unipro-assist-input" className="sr-only">
            Ask Unipro Assist about products, sizes, materials, or contact details
          </label>
          <input
            ref={inputRef}
            id="unipro-assist-input"
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Ask (e.g. Hex Bolt M12, Button M14, Hex vs Allen)..."
            maxLength={400}
            className="h-11 min-w-0 flex-1 rounded-[2px] border border-border-strong bg-canvas/70 px-3 font-body text-[0.875rem] text-charcoal placeholder:text-ink-muted focus:border-charcoal focus:bg-surface focus:outline-2 focus:outline-orange focus:outline-offset-[-1px]"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isSending}
            aria-label="Send message to Unipro Assist"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-orange bg-orange px-3.5 font-body text-[0.8125rem] font-semibold text-charcoal unipro-press transition-[background-color,border-color,transform] duration-150 hover:bg-orange-hover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-charcoal focus-visible:outline-offset-2"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </form>

        {/* Grounded Verification Notice */}
        <div className="border-t border-border-hairline bg-canvas px-4 py-2 text-[0.6875rem] leading-4 text-ink-secondary">
          Grounded strictly in verified Unipro website &amp; catalogue data.
        </div>
      </aside>
    </>
  );
}
