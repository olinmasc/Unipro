"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react";
import { BrandLogo, Button, ButtonLink, Container, Eyebrow, SoundToggle } from "@/components/ui";
import {
  CAPABILITY_NAV_ITEMS,
  PHASE_ONE_FAMILIES,
  PRIMARY_NAV_LINKS,
  STAGE_TWO_SEARCH_INDEX,
} from "@/data/navigation";
import { cn } from "@/lib/cn";
import {
  getQueuedEnquiryItems,
  getQueuedEnquiryServerSnapshot,
  openRfqCartDrawer,
  subscribeEnquiryBus,
} from "@/lib/enquiry-bus";

type ActiveMenu = "products" | "capabilities" | null;

export function SiteHeader() {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<ActiveMenu>("products");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInstant, setSearchInstant] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null);
  const rfqItems = useSyncExternalStore(
    subscribeEnquiryBus,
    getQueuedEnquiryItems,
    getQueuedEnquiryServerSnapshot
  );
  const rfqCount = rfqItems.length;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveMenu(null);
        setMobileOpen(false);
        // 100+/day keyboard command opens/closes instantly (0ms per motion standards)
        setSearchInstant(true);
        setSearchOpen((prev) => !prev);
        return;
      }

      if (event.key === "Escape") {
        setActiveMenu(null);
        setMobileOpen(false);
        setSearchInstant(false);
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!activeMenu) return;

    const onPointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setActiveMenu(null);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [activeMenu]);

  useEffect(() => {
    if (mobileOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const frame = requestAnimationFrame(() => {
      mobileCloseBtnRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [mobileOpen]);

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return STAGE_TWO_SEARCH_INDEX.slice(0, 9);
    return STAGE_TWO_SEARCH_INDEX.filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        entry.detail.toLowerCase().includes(query) ||
        entry.category.toLowerCase().includes(query) ||
        entry.keywords.some((kw) => kw.includes(query))
    );
  }, [searchQuery]);

  const toggleMenu = (menu: Exclude<ActiveMenu, null>) => {
    setSearchOpen(false);
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const openSearchByClick = () => {
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchInstant(false);
    setSearchOpen(true);
  };

  const closeAll = () => {
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        aria-hidden={mobileOpen || searchOpen}
        inert={mobileOpen || searchOpen}
        style={{ viewTransitionName: "site-header" }}
        className={cn(
          "sticky top-0 z-40 w-full bg-canvas transition-colors duration-150 border-b",
          isScrolled || activeMenu
            ? "border-border-strong"
            : "border-border-hairline"
        )}
      >
        <Container className="flex h-16 lg:h-[72px] items-center justify-between gap-2.5 xl:gap-4 lg:px-6 xl:px-10">
          {/* Left: Original UF Monogram + Unipro Fasteners Pvt. Ltd. Wordmark */}
          <Link
            href="/"
            transitionTypes={["nav-back"]}
            onClick={closeAll}
            className="inline-flex shrink-0 items-center rounded-[2px] py-1 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            <BrandLogo surface="light" size="md" showWordmark />
          </Link>

          {/* Center: Desktop Primary Navigation (>= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex h-full shrink-0 items-center gap-3 xl:gap-6"
          >
            {PRIMARY_NAV_LINKS.map((item) => {
              if (item.hasDropdown) {
                const isOpen = activeMenu === item.hasDropdown;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.hasDropdown}-desktop-menu`}
                    onClick={() => toggleMenu(item.hasDropdown!)}
                    className={cn(
                      "relative inline-flex h-full items-center gap-1.5 px-1 font-body text-[0.875rem] font-medium text-charcoal transition-colors duration-150 hover:text-orange-text cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]",
                      isOpen && "text-orange-text"
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-150 ease-[var(--ease-out)]",
                        isOpen && "rotate-180"
                      )}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 bottom-0 h-[2px] origin-center bg-orange transition-[opacity,transform] duration-150 ease-[var(--ease-out)]",
                        isOpen ? "opacity-100 scale-x-100" : "opacity-0 scale-x-50"
                      )}
                    />
                  </button>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={closeAll}
                  className="group relative inline-flex h-full items-center px-1 font-body text-[0.875rem] font-medium text-charcoal transition-colors duration-150 hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-center scale-x-50 bg-orange opacity-0 transition-[opacity,transform] duration-150 ease-[var(--ease-out)] group-hover:scale-x-100 group-hover:opacity-100"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Sound Toggle, Search Trigger, Request a Quote CTA & Mobile Drawer Trigger */}
          <div className="flex shrink-0 items-center gap-2 xl:gap-2.5">
            <SoundToggle variant="header" />
            <button
              type="button"
              onClick={openSearchByClick}
              aria-label="Search product families and capabilities (Command K)"
              title="Search (⌘K)"
              className="inline-flex h-11 w-11 lg:h-10 lg:w-10 items-center justify-center rounded-[2px] border border-border-hairline bg-surface text-charcoal unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>

            <div className="hidden md:block shrink-0">
              <Button
                type="button"
                data-slot="header-rfq-trigger"
                onClick={() => {
                  closeAll();
                  openRfqCartDrawer();
                }}
                variant="primary"
                size="sm"
                magnetic
                className="h-10 px-3 xl:px-4 text-[0.8125rem] xl:text-[0.875rem] whitespace-nowrap"
              >
                <span>Request a Quote</span>
                {rfqCount > 0 && (
                  <span
                    data-slot="header-rfq-count"
                    className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] bg-charcoal px-1.5 font-mono text-[0.6875rem] font-bold text-ink-on-dark tabular-nums"
                  >
                    {rfqCount}
                  </span>
                )}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                setSearchOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-[2px] border border-border-hairline bg-surface text-charcoal unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </Container>

        {/* Desktop Products Mega-Menu (8 Approved Phase 1 Families, interruptible enter/exit) */}
        <div
          id="products-desktop-menu"
          role="region"
          aria-label="Core product families menu"
          data-state={activeMenu === "products" ? "open" : "closed"}
          aria-hidden={activeMenu !== "products"}
          inert={activeMenu !== "products"}
          className="unipro-dropdown-panel hidden lg:block absolute inset-x-0 top-full border-b border-border-strong bg-surface shadow-[var(--shadow-overlay)]"
        >
          <Container className="py-8">
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-9 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-3">
                  <Eyebrow>PRECISION COLD-FORGED SERIES · EIGHT CORE PRODUCT FAMILIES</Eyebrow>
                  <div className="flex items-center gap-4">
                    <span className="text-[0.75rem] font-medium text-ink-secondary">
                      Standard Metric Series (ISO / DIN Compliant) · Custom Tolerances Confirmed on RFQ
                    </span>
                    <Link
                      href="/products"
                      transitionTypes={["nav-forward"]}
                      onClick={closeAll}
                      className="group inline-flex items-center gap-1 font-body text-[0.75rem] font-semibold text-charcoal transition-colors hover:text-orange-text focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                    >
                      <span>Explore All Products</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 unipro-arrow-shift"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                  {PHASE_ONE_FAMILIES.map((family) => (
                    <Link
                      key={family.id}
                      href={family.href}
                      transitionTypes={["nav-forward"]}
                      onClick={closeAll}
                      className="group flex flex-col justify-between border border-border-hairline bg-canvas/40 p-3.5 rounded-[2px] unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                            {family.name}
                          </span>
                          {family.cinematicAvailable ? (
                            <span className="inline-flex items-center gap-1 border border-charcoal bg-charcoal px-2 py-0.5 font-body text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-ink-on-dark rounded-[2px]">
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-orange"
                                aria-hidden="true"
                              />
                              3D
                            </span>
                          ) : (
                            <ArrowRight
                              className="h-3.5 w-3.5 text-ink-secondary unipro-arrow-shift group-hover:text-orange-text"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="text-[0.75rem] font-medium text-ink-secondary">
                          {family.catalogueLabel}
                        </p>
                      </div>
                      <p className="mt-2.5 text-[0.75rem] leading-4 text-ink-muted">
                        {family.specStatus}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-3 flex flex-col justify-between border-l border-border-hairline pl-8">
                <div className="space-y-4">
                  <Eyebrow tone="accent">ENGINEERED SOLUTIONS</Eyebrow>
                  <div className="space-y-2">
                    <p className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                      Custom Drawing Fasteners
                    </p>
                    <p className="text-[0.8125rem] leading-5 text-ink-secondary">
                      Manufactured to customer engineering drawings, including
                      partial forged – CNC finished components.
                    </p>
                  </div>
                  <div className="border-t border-border-hairline pt-3 space-y-1">
                    <p className="text-[0.75rem] font-semibold text-charcoal">
                      Central Product Catalogue
                    </p>
                    <p className="text-[0.75rem] leading-4 text-ink-secondary">
                      Browse all eight cold-forged fastener families, metric
                      dimensional tables, and interactive 3D models.
                    </p>
                  </div>
                </div>

                <div className="pt-6 space-y-2">
                  <ButtonLink
                    href="/products"
                    transitionTypes={["nav-forward"]}
                    onClick={closeAll}
                    variant="secondary"
                    size="sm"
                    showArrow
                    className="w-full"
                  >
                    View All Products
                  </ButtonLink>
                  <ButtonLink
                    href="/#enquiry"
                    onClick={closeAll}
                    variant="primary"
                    size="sm"
                    showArrow
                    className="w-full"
                  >
                    Request a Quotation
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </div>

        {/* Desktop Capabilities Dropdown */}
        <div
          id="capabilities-desktop-menu"
          role="region"
          aria-label="Capabilities menu"
          data-state={activeMenu === "capabilities" ? "open" : "closed"}
          aria-hidden={activeMenu !== "capabilities"}
          inert={activeMenu !== "capabilities"}
          className="unipro-dropdown-panel hidden lg:block absolute inset-x-0 top-full border-b border-border-strong bg-surface shadow-[var(--shadow-overlay)]"
        >
          <Container className="py-6">
            <div className="grid grid-cols-12 gap-6 items-start">
              <div className="col-span-3 space-y-1.5">
                <Eyebrow>ENGINEERING CAPABILITIES</Eyebrow>
                <p className="text-[0.8125rem] leading-5 text-ink-secondary">
                  Cold forging, thread rolling, tooling management, and verified
                  material specifications.
                </p>
              </div>
              <div className="col-span-9 grid grid-cols-3 gap-4">
                {CAPABILITY_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeAll}
                    className="group border border-border-hairline bg-canvas/40 p-4 rounded-[2px] unipro-press transition-[background-color,border-color,transform] duration-150 hover:border-charcoal hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                        {item.title}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-ink-secondary unipro-arrow-shift group-hover:text-orange-text"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-[0.75rem] leading-5 text-ink-secondary">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer (< 1024px, interruptible --ease-drawer) */}
      <div
        data-state={mobileOpen ? "open" : "closed"}
        style={{ "--overlay-exit-duration": "280ms" } as React.CSSProperties}
        className="unipro-overlay-host fixed inset-0 z-50 lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div
          data-state={mobileOpen ? "open" : "closed"}
          className="unipro-drawer-backdrop fixed inset-0 bg-charcoal/40"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
        <aside
          id="mobile-nav-drawer"
          data-state={mobileOpen ? "open" : "closed"}
          className="unipro-drawer-sheet fixed inset-y-0 right-0 flex w-full max-w-[400px] flex-col bg-canvas border-l border-border-strong shadow-[var(--shadow-modal)]"
        >
          <div className="flex h-16 items-center justify-between border-b border-border-hairline px-4 md:px-6">
            <BrandLogo surface="light" size="sm" showWordmark />
            <button
              ref={mobileCloseBtnRef}
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-border-hairline bg-surface text-charcoal unipro-press hover:border-charcoal cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 divide-y divide-border-hairline">
            {/* Products Accordion */}
            <div className="py-2">
              <button
                type="button"
                aria-expanded={mobileAccordion === "products"}
                onClick={() =>
                  setMobileAccordion((prev) =>
                    prev === "products" ? null : "products"
                  )
                }
                className="flex min-h-[44px] w-full items-center justify-between font-heading text-[1rem] font-semibold text-charcoal cursor-pointer"
              >
                <span>Products (8 Core Families)</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-150 ease-[var(--ease-out)]",
                    mobileAccordion === "products" && "rotate-180"
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>

              {mobileAccordion === "products" && (
                <ul className="mt-2 mb-3 grid grid-cols-1 gap-1.5 pl-2 border-l-2 border-orange">
                  <li>
                    <Link
                      href="/products"
                      transitionTypes={["nav-forward"]}
                      onClick={closeAll}
                      className="flex min-h-[44px] items-center justify-between rounded-[2px] bg-surface px-3 py-2 border border-border-hairline transition-colors hover:border-charcoal"
                    >
                      <span className="text-[0.875rem] font-semibold text-charcoal">
                        Explore All Products
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-orange-text"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                  {PHASE_ONE_FAMILIES.map((family) => (
                    <li key={family.id}>
                      <Link
                        href={family.href}
                        transitionTypes={["nav-forward"]}
                        onClick={closeAll}
                        className="flex min-h-[44px] flex-col justify-center rounded-[2px] px-3 py-2 transition-colors hover:bg-surface-subtle"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[0.875rem] font-semibold text-charcoal">
                            {family.name}
                          </span>
                          {family.cinematicAvailable && (
                            <span className="border border-charcoal bg-charcoal px-2 py-0.5 text-[0.75rem] font-semibold uppercase text-ink-on-dark rounded-[2px]">
                              3D Showcase
                            </span>
                          )}
                        </div>
                        <span className="text-[0.75rem] text-ink-secondary">
                          {family.catalogueLabel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Capabilities Accordion */}
            <div className="py-2">
              <button
                type="button"
                aria-expanded={mobileAccordion === "capabilities"}
                onClick={() =>
                  setMobileAccordion((prev) =>
                    prev === "capabilities" ? null : "capabilities"
                  )
                }
                className="flex min-h-[44px] w-full items-center justify-between font-heading text-[1rem] font-semibold text-charcoal cursor-pointer"
              >
                <span>Capabilities</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-150 ease-[var(--ease-out)]",
                    mobileAccordion === "capabilities" && "rotate-180"
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>

              {mobileAccordion === "capabilities" && (
                <ul className="mt-2 mb-3 space-y-1.5 pl-2 border-l-2 border-border-strong">
                  {CAPABILITY_NAV_ITEMS.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={closeAll}
                        className="flex min-h-[44px] flex-col justify-center rounded-[2px] px-3 py-2 transition-colors hover:bg-surface-subtle"
                      >
                        <span className="text-[0.875rem] font-semibold text-charcoal">
                          {item.title}
                        </span>
                        <span className="text-[0.75rem] text-ink-secondary">
                          {item.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Direct Links */}
            {PRIMARY_NAV_LINKS.filter((link) => !link.hasDropdown).map(
              (link) => (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={closeAll}
                  className="flex min-h-[48px] items-center justify-between font-heading text-[1rem] font-semibold text-charcoal transition-colors hover:text-orange-text"
                >
                  <span>{link.label}</span>
                  <ArrowRight
                    className="h-4 w-4 text-ink-secondary"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              )
            )}
          </div>

          <div className="border-t border-border-hairline bg-surface p-4 md:p-6 space-y-3">
            <SoundToggle variant="drawer" />
            <Button
              type="button"
              onClick={() => {
                closeAll();
                openRfqCartDrawer();
              }}
              variant="primary"
              size="md"
              showArrow
              className="w-full"
            >
              <span>
                Request a Quote{rfqCount > 0 ? ` (${rfqCount})` : ""}
              </span>
            </Button>
            <p className="text-[0.75rem] text-ink-secondary text-center">
              Precision. Reliability. Engineering. · Est. 2000
            </p>
          </div>
        </aside>
      </div>

      {/* Search Overlay (Instant on ⌘K, smooth 280ms ease-out scale(0.96 -> 1) on button click) */}
      <div
        data-state={searchOpen ? "open" : "closed"}
        data-instant={searchInstant ? "true" : "false"}
        style={{ "--overlay-exit-duration": "var(--duration-exit)" } as React.CSSProperties}
        className="unipro-overlay-host fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 md:pt-24"
        role="dialog"
        aria-modal="true"
        aria-label="Search core product families and capabilities"
        aria-hidden={!searchOpen}
        inert={!searchOpen}
      >
        <div
          data-state={searchOpen ? "open" : "closed"}
          className={cn(
            "unipro-drawer-backdrop fixed inset-0 bg-charcoal/45",
            searchInstant && "transition-none!"
          )}
          onClick={() => {
            setSearchInstant(false);
            setSearchOpen(false);
          }}
          aria-hidden="true"
        />
        <div
          data-state={searchOpen ? "open" : "closed"}
          data-instant={searchInstant ? "true" : "false"}
          className="unipro-modal-dialog relative z-10 w-full max-w-2xl border border-charcoal bg-surface rounded-[4px] shadow-[var(--shadow-modal)] overflow-hidden"
        >
          <div className="flex items-center gap-3 border-b border-border-hairline px-4 h-14">
            <Search
              className="h-4 w-4 text-ink-secondary shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 8 core product families, capabilities, or material focus..."
              aria-label="Search product families and capabilities"
              className="h-full w-full rounded-[2px] bg-transparent px-2 text-[0.9375rem] text-charcoal placeholder:text-ink-secondary focus-visible:outline-2 focus-visible:outline-charcoal focus-visible:outline-offset-[-1px]"
            />
            <button
              type="button"
              onClick={() => {
                setSearchInstant(false);
                setSearchOpen(false);
              }}
              aria-label="Close search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border-hairline text-charcoal unipro-press hover:bg-surface-subtle cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto divide-y divide-border-hairline">
            {filteredResults.length > 0 ? (
              filteredResults.map((entry) => (
                <Link
                  key={entry.id}
                  href={entry.href}
                  transitionTypes={
                    entry.href.startsWith("/products") ? ["nav-forward"] : undefined
                  }
                  onClick={closeAll}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-orange-tint focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-[0.9375rem] font-semibold text-charcoal">
                        {entry.title}
                      </span>
                      <span className="border border-border-hairline bg-canvas px-2 py-0.5 text-[0.75rem] font-medium text-ink-secondary rounded-[2px]">
                        {entry.category}
                      </span>
                      {entry.badge && (
                        <span className="border border-charcoal bg-charcoal px-2 py-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-ink-on-dark rounded-[2px]">
                          {entry.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[0.75rem] text-ink-secondary">
                      {entry.detail}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-secondary"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              ))
            ) : (
              <div className="px-4 py-8 text-center space-y-1">
                <p className="text-[0.875rem] font-medium text-charcoal">
                  No matching entries for &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-[0.75rem] text-ink-secondary">
                  Try searching Hex Bolts, Allen Bolts, CSK, Button Head, Grub
                  Screws, Hex Nuts, Washers, Studs, or SS 316.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border-hairline bg-canvas px-4 py-2.5 text-[0.75rem] text-ink-secondary">
            <span>Standard Metric Catalogue · Direct product pages</span>
            <span className="tabular-nums">ESC to close</span>
          </div>
        </div>
      </div>
    </>
  );
}
