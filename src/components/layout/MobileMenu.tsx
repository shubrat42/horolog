"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { storeConfig } from "@/config/store";
import { useDialogFocus } from "@/hooks/useDialogFocus";

export default function MobileMenu({
  open,
  onClose,
  onSearch,
}: {
  open: boolean;
  onClose: () => void;
  onSearch: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useDialogFocus(open, panelRef, onClose, closeRef);

  if (!open) return null;

  return (
    <div
      id="mobile-menu"
      ref={panelRef}
      className="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
    >
      <div className="mobile-menu__head">
        <Logo onClick={onClose} />
        <button
          ref={closeRef}
          type="button"
          className="icon-button icon-button--light"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={22} strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>

      <div className="mobile-menu__body">
        <nav aria-label="Mobile primary">
          <ul className="mobile-menu__primary">
            {storeConfig.navigation.map((item, index) => (
              <li key={item.href}>
                <Link href={item.href} className="mobile-menu__link" onClick={onClose}>
                  <span>{item.label}</span>
                  <span className="mobile-menu__index" aria-hidden="true">
                    0{index + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mobile-menu__secondary">
          <p className="label-meta">Explore</p>
          <ul>
            {storeConfig.secondaryNavigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={onClose}>
                  {item.label}
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li>
              <button type="button" onClick={onSearch} className="mobile-menu__search">
                Search the collection
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="mobile-menu__foot">
        <p>{storeConfig.tagline}</p>
        <p>Concept showcase · India</p>
      </div>
    </div>
  );
}
