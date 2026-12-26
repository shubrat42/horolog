import type { Metadata } from "next";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { storeConfig } from "@/config/store";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "HOROLOG is a proposed multi-brand watch retail concept for India. Read the concept story and see which details are placeholders for a real retailer.",
};

const PRINCIPLES = [
  {
    number: "01",
    title: "CURATION",
    copy: "A smaller, clearer selection. Each house and each piece earns its place for a reason — design, craft or a particular way of measuring time.",
  },
  {
    number: "02",
    title: "COUNSEL",
    copy: "Time to understand the person before the purchase. The concept is built around unhurried advice, comparison and the confidence to say “not this one”.",
  },
  {
    number: "03",
    title: "CARE",
    copy: "A relationship that continues after the handover. Real after-sales commitments must be defined by the retailer and stated clearly before launch.",
  },
];

const LIVE_ITEMS = [
  "Retailer story, founding year and city",
  "Verified brand relationships and authorised use of logos",
  "Approved product photography and official model names",
  "Current prices, specifications and stock information",
  "Real boutique addresses, phone number, email and opening hours",
  "A connected enquiry backend and privacy policy",
  "Live social profiles and legal / company details",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title={
          <>
            A MORE PERSONAL
            <br />
            RELATIONSHIP
            <br />
            WITH TIME.
          </>
        }
        intro={
          <p>
            HOROLOG is a proposed multi-brand watch retail concept for India.
            This page shows how a real retailer&apos;s story, people and boutique
            experience could be presented — with unknown facts left as clear
            placeholders.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Our Story" },
        ]}
        note="This is a concept story, not the history of an existing business."
      />

      <section className="about-story section" aria-labelledby="about-story-title">
        <div className="container about-story__grid">
          <div className="about-story__copy">
            <ScrollReveal>
              <p className="eyebrow">The idea</p>
            </ScrollReveal>
            <ScrollReveal delay={70}>
              <h2 id="about-story-title" className="about-story__title display">
                A HOUSE BUILT
                <br />
                AROUND ATTENTION.
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={130}>
              <p className="about-story__lede">
                Buying a watch is rarely urgent. It is personal, often
                celebratory, sometimes simply a long-held intention.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={180}>
              <div className="about-story__body">
                <p>
                  HOROLOG is designed around that truth. Instead of an endless
                  shelf, it offers a considered edit. Instead of a checkout race,
                  it makes room for a conversation. The aim is a quieter kind of
                  retail: warm, knowledgeable and confident enough not to hurry.
                </p>
                <p>
                  The brand identity, typography and digital experience are
                  white-label ready. A real retailer can replace the placeholders
                  here with their own history, people and boutique details
                  without rebuilding the site.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={230}>
              <div className="placeholder-block">
                <span className="label-meta">
                  Retailer story placeholder — replace before launch
                </span>
                <p>
                  “[Retailer name] was founded in [founding year] in [city].
                  Today, our team welcomes guests at [number] boutique(s) in
                  [locations].”
                </p>
                <p className="placeholder-block__hint">
                  No historical facts about an existing retailer have been
                  invented for this showcase.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <div className="about-story__gallery" aria-label="Photographs">
            <ScrollReveal variant="wipe" className="about-story__fig about-story__fig--large">
              <Image
                src="/images/editorial/photo/boutique.jpg"
                alt="Photograph of a bright watch boutique interior with glass display cases and a visitor at the counter."
                fill
                sizes="(max-width: 960px) 100vw, 44vw"
                className="about-story__img"
              />
              <span className="about-story__caption">
                Photograph · a watch boutique interior · not the HOROLOG location
              </span>
            </ScrollReveal>
            <ScrollReveal
              variant="wipe"
              delay={120}
              className="about-story__fig about-story__fig--small"
            >
              <Image
                src="/images/editorial/photo/intro.jpg"
                alt="Photograph of a rose-gold Omega Constellation with a light champagne dial on a blue leather strap."
                fill
                sizes="(max-width: 960px) 50vw, 22vw"
                className="about-story__img"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="principles section" aria-labelledby="principles-title">
        <div className="container">
          <div className="principles__head">
            <div>
              <p className="eyebrow eyebrow--light">How we would serve</p>
              <h2 id="principles-title" className="principles__title display">
                THE HOROLOG WAY.
              </h2>
            </div>
            <p>
              Three principles shape the concept experience. They describe
              intent — not verified services of an existing retailer.
            </p>
          </div>

          <ol className="principles__list">
            {PRINCIPLES.map((principle) => (
              <li key={principle.number} className="principle">
                <span className="principle__num" aria-hidden="true">
                  {principle.number}
                </span>
                <h3 className="principle__title">{principle.title}</h3>
                <p className="principle__copy">{principle.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="truth section" aria-labelledby="truth-title">
        <div className="container">
          <div className="truth__head">
            <p className="eyebrow">Transparency</p>
            <h2 id="truth-title" className="truth__title display">
              WHAT IS REAL —
              <br />
              AND WHAT IS PLACEHOLDER.
            </h2>
          </div>

          <div className="truth__grid">
            <div className="truth__col">
              <h3>Working in this demonstration</h3>
              <ul>
                <li>
                  <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  Every route, link, search field, filter and sort control
                </li>
                <li>
                  <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  Scroll-controlled pre-rendered watch films, with static
                  fallbacks for reduced-motion users
                </li>
                <li>
                  <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  Responsive desktop, tablet and mobile layouts
                </li>
                <li>
                  <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  Local enquiry-form validation and a clear demo confirmation
                </li>
                <li>
                  <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  Central store configuration, reusable brand and product data
                </li>
              </ul>
            </div>

            <div className="truth__col truth__col--muted">
              <h3>Required before a live launch</h3>
              <ul>
                {LIVE_ITEMS.map((item) => (
                  <li key={item}>
                    <Plus size={15} strokeWidth={1.6} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="truth__cta">
            <Button href="/contact" variant="dark" icon>
              Talk to the boutique
            </Button>
            <Button href="/watches" variant="outline-dark" icon>
              Explore the catalogue
            </Button>
          </div>

          <p className="demo-note demo-note--light truth__note">
            {storeConfig.demoNotice}
          </p>
        </div>
      </section>
    </>
  );
}
