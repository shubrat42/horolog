import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import ScrollReveal from "@/components/animations/ScrollReveal";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "HOROLOG is a house for fine watches in Colaba, Mumbai. Eight watchmaking houses, one considered selection, and time to help you choose well.",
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
    copy: "Time to understand the person before the purchase. Unhurried advice, honest comparison and the confidence to say “not this one”.",
  },
  {
    number: "03",
    title: "CARE",
    copy: "A relationship that continues after the handover — servicing, sizing and advice for as long as you wear the watch.",
  },
];

const GALLERY_ITEMS = [
  "Private viewings every day, by appointment",
  "Unhurried advice from our watch team",
  "Bracelet sizing and fitting while you wait",
  "Servicing and restoration through our workshop partners",
  "Hand delivery in Mumbai and complimentary gift wrapping",
];

const ORDER_ITEMS = [
  "New, unworn pieces with box and papers",
  "Manufacturer's international warranty",
  "Complimentary insured delivery across India",
  "14-day returns on unworn pieces",
  "A secure payment link shared by our concierge team",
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
            HOROLOG is a multi-brand house for fine watches in Colaba, Mumbai.
            We bring together eight watchmaking houses and a small, considered
            selection — and we take the time to help you find the one that is
            right for you.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Our Story" },
        ]}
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
                  Every piece is chosen by hand and prepared by our watch team
                  before it reaches the counter. The watch you can turn in 3D on
                  our home page, the HOROLOG Concept Calibre, is our own design
                  study of how a mechanical watch works — layer by layer. It is
                  not offered for sale.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <div className="about-story__gallery" aria-label="Photographs">
            <ScrollReveal variant="wipe" className="about-story__fig about-story__fig--large">
              <Image
                src="/images/craft/photo/movement.jpg"
                alt="Original render of the HOROLOG Concept Calibre: the dial lifted away from the movement to show the gears, bridges and balance wheel."
                fill
                sizes="(max-width: 960px) 100vw, 44vw"
                className="about-story__img"
              />
              <span className="about-story__caption">
                Original HOROLOG render · The Concept Calibre, dial lifted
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
              <p className="eyebrow eyebrow--light">How we serve</p>
              <h2 id="principles-title" className="principles__title display">
                THE HOROLOG WAY.
              </h2>
            </div>
            <p>Three principles shape everything we do at the counter.</p>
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

      <section className="truth section" aria-labelledby="promise-title">
        <div className="container">
          <div className="truth__head">
            <p className="eyebrow">The HOROLOG promise</p>
            <h2 id="promise-title" className="truth__title display">
              LOOKED AFTER,
              <br />
              FROM THE FIRST DAY.
            </h2>
          </div>

          <div className="truth__grid">
            <div className="truth__col">
              <h3>At the gallery</h3>
              <ul>
                {GALLERY_ITEMS.map((item) => (
                  <li key={item}>
                    <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="truth__col truth__col--muted">
              <h3>With every order</h3>
              <ul>
                {ORDER_ITEMS.map((item) => (
                  <li key={item}>
                    <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="truth__cta">
            <Button href="/contact" variant="dark" icon>
              Book a private viewing
            </Button>
            <Button href="/watches" variant="outline-dark" icon>
              Explore the collection
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
