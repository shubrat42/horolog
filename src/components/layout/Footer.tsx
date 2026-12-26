import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { storeConfig } from "@/config/store";
import { collections } from "@/data/collections";

const exploreLinks = [
  { label: "All Watches", href: "/watches" },
  { label: "Collections", href: "/collections" },
  { label: "Brands", href: "/brands" },
  { label: "Our Story", href: "/about" },
  { label: "Contact & Boutique", href: "/contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" aria-label="Site footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo size="large" className="footer__logo" />
            <p className="footer__tagline">{storeConfig.tagline}</p>
            <p className="footer__brand-copy">
              A concept multi-brand watch retail experience, designed for the
              Indian market.
            </p>
          </div>

          <nav className="footer__col" aria-label="Explore">
            <p className="label-meta">Explore</p>
            <ul>
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__col" aria-label="Collections">
            <p className="label-meta">Collections</p>
            <ul>
              {collections.map((collection) => (
                <li key={collection.slug}>
                  <Link href={`/collections/${collection.slug}`}>{collection.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__col--visit">
            <p className="label-meta">Visit &amp; enquire</p>
            <address>
              <p>{storeConfig.contact.addressLine1}</p>
              <p>
                {storeConfig.contact.addressLine2}
                <br />
                {storeConfig.contact.city}
              </p>
            </address>
            <p className="footer__contact-line">{storeConfig.contact.phone}</p>
            <p className="footer__contact-line">{storeConfig.contact.email}</p>
            <Link href="/contact" className="link-line link-line--light footer__visit-link">
              Plan your visit
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="footer__middle">
          <p className="label-meta">Follow the house</p>
          <ul className="footer__social">
            {storeConfig.socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} — placeholder profile link (opens in a new tab)`}
                >
                  {social.label}
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="footer__social-note">{storeConfig.socialNote}</p>
        </div>

        <div className="footer__bottom">
          <p>{storeConfig.demoNotice}</p>
          <p className="footer__copyright">
            © {year} {storeConfig.storeName}. Concept showcase.
          </p>
        </div>
      </div>
    </footer>
  );
}
