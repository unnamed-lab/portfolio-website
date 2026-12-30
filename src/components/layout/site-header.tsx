"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Cancel01Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";
import { profile } from "@/content/profile";
import { cn } from "@/lib/cn";
import SocialLinks from "@/components/ui/social-links";

const NAV_ITEMS = [
  { label: "Work", href: "/#work" },
  { label: "Thinking", href: "/#thinking" },
  { label: "Stack", href: "/#stack" },
  { label: "About", href: "/#about" },
  { label: "Beyond", href: "/#beyond" },
  { label: "Contact", href: "/#contact" },
] as const;

function subscribeToHash(notify: () => void): () => void {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

const MENU_CONTROL = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:hidden";

export default function SiteHeader(): React.JSX.Element {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const [active, setActive] = useState("");
  // A fragment link works before hydration. Preserve a menu opened during the download.
  const fragmentOpen = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash === "#mobile-menu",
    () => null,
  );
  const [expanded, setExpanded] = useState(false);
  const open = expanded || fragmentOpen === true;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let positions: { href: string; top: number }[] = [];
    let end = Infinity;
    let current: string | undefined;
    let raised: boolean | undefined;
    const onScroll = (): void => {
      const y = window.scrollY;
      const next = pathname.startsWith("/work/") ? "/#work" : y >= end - 2 ? "/#contact" :
        positions.find(point => point.top <= y + Math.max(100, window.innerHeight * .27))?.href ?? "";
      if (current !== next) setActive(current = next);
      if (raised !== (y > 8)) setScrolled(raised = y > 8);
    };
    const measure = (): void => {
      positions = NAV_ITEMS.flatMap(({ href }) => {
        const section = document.getElementById(href.slice(2));
        return section ? [{ href, top: section.getBoundingClientRect().top + window.scrollY }] : [];
      }).reverse();
      end = pathname === "/" ? document.documentElement.scrollHeight - window.innerHeight : Infinity;
      onScroll();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  function closeMenu(): void {
    setExpanded(false);
    if (window.location.hash === "#mobile-menu") window.location.replace("#navigation");
  }

  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus({ preventScroll: true });
    const escape = (e: KeyboardEvent): void => {
      if (e.key !== "Escape") return;
      closeMenu();
      buttonRef.current?.focus({ preventScroll: true });
    };
    const outside = (e: Event): void => {
      if (e.target instanceof Node && !menuRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) closeMenu();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onHistory = (): void => {
      setExpanded(false);
      if (menuRef.current?.contains(document.activeElement)) buttonRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("popstate", onHistory);
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("popstate", onHistory);
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <header
      id="navigation"
      className={cn(
        "group/header sticky top-0 z-50 border-b bg-paper/85 backdrop-blur-md transition-colors",
        scrolled || open ? "border-rule" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-4 px-5 md:px-10">
        <Link
          href="/#top"
          onClick={closeMenu}
          className="flex min-h-11 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
        >
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            {profile.name}
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted xl:inline">
            aka {profile.nickname}
          </span>
          <span className="sr-only">, back to top</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-4 md:flex lg:gap-6">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active === item.href ? "location" : undefined}
              className="inline-flex min-h-11 items-center text-sm font-medium text-ink/80 underline-offset-4 transition-colors hover:text-forest hover:underline focus-visible:text-forest focus-visible:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <SocialLinks className="hidden lg:flex" />
          <Link
            href="/#contact"
            onClick={closeMenu}
            className="hidden min-h-11 items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-forest-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:inline-flex"
          >
            Let&apos;s talk
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
          </Link>
          {fragmentOpen === null ? (
            <>
              <a href="#mobile-menu" className={`${MENU_CONTROL} group-has-[:target]/header:hidden`} aria-label="Open menu">
                <HugeiconsIcon icon={Menu01Icon} size={20} aria-hidden />
              </a>
              <a href="#navigation" className="hidden size-11 items-center justify-center max-md:group-has-[:target]/header:inline-flex" aria-label="Close menu">
                <HugeiconsIcon icon={Cancel01Icon} size={20} aria-hidden />
              </a>
            </>
          ) : (
            <button ref={buttonRef} type="button" className={MENU_CONTROL}
              aria-controls="mobile-menu" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => open ? closeMenu() : setExpanded(true)}>
              <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={20} aria-hidden />
            </button>
          )}
        </div>
      </div>

        <div
          id="mobile-menu"
          ref={menuRef}
          className={cn("absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-y border-rule bg-paper text-ink md:hidden", !open && "hidden", fragmentOpen === null && "max-md:target:block")}
        >
          <nav aria-label="Mobile" className="mx-auto max-w-[1360px] px-5 py-3">
            <ul className="flex flex-col">
              {NAV_ITEMS.map((item, i) => (
                <li key={item.href}>
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={pathname === "/" ? item.href.slice(1) : item.href}
                    aria-current={active === item.href ? "location" : undefined}
                    onClick={() => setExpanded(false)}
                    className="flex min-h-12 items-center justify-between border-b border-rule/70 font-display text-2xl text-ink last:border-b-0 focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    {item.label}
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={20}
                      className="text-muted"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between py-4">
              <SocialLinks />
              <Link
                href="/#contact"
                onClick={() => setExpanded(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Let&apos;s talk
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
              </Link>
            </div>
          </nav>
        </div>
    </header>
  );
}
