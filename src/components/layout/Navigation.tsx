"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import Logo from "@/components/ui/Logo";
import MobileMenu from "@/components/layout/MobileMenu";
import SearchOverlay from "@/components/layout/SearchOverlay";
import CartButton from "@/components/cart/CartButton";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

export default function Navigation() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [solid, setSolid] = useState(!isHome);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openSearch = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(true);
  }, []);

  // Close overlays after navigation.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Transparent over the dark hero; warm ivory after the hero has left.
  useEffect(() => {
    if (!isHome) {
      setSolid(true);
      return;
    }
    const update = () => {
      const sentinel = document.querySelector<HTMLElement>("[data-nav-sentinel]");
      setSolid(!sentinel || sentinel.getBoundingClientRect().top <= 80);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const timers = [window.setTimeout(update, 350), window.setTimeout(update, 1400)];
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [isHome, pathname]);

  // Lock page scroll while an overlay is open.
  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen, searchOpen]);

  // Close the mobile menu if the viewport grows past tablet/desktop.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <header className={cn("nav", solid && "nav--solid")}>
        <div className="nav__inner container">
          <Logo className="nav__logo" />

          <nav className="nav__links" aria-label="Primary">
            {storeConfig.navigation.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav__link"
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="nav__actions">
            <button
              type="button"
              className="nav__action"
              onClick={() => setSearchOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
            >
              <Search size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>Search</span>
            </button>
            <CartButton variant="desktop" />
            <Link href="/contact" className="nav__discover">
              Visit us
            </Link>
          </div>

          <div className="nav__mobile-actions">
            <button
              type="button"
              className="nav__icon-button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
            >
              <Search size={19} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <CartButton variant="icon" />
            <button
              type="button"
              className="nav__icon-button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu size={22} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} onSearch={openSearch} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
