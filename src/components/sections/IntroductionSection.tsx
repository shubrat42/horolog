import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/animations/ScrollReveal";
import { storeConfig } from "@/config/store";

const INTRO = storeConfig.home.intro;

export default function IntroductionSection() {
  return (
    <section className="intro section" aria-labelledby="intro-title">
      <div className="container intro__grid">
        <div className="intro__copy">
          <Reveal>
            <p className="eyebrow">{INTRO.eyebrow}</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="intro-title" className="intro__title display">
              A LEGACY
              <br />
              IN EVERY DETAIL.
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="intro__lede">{INTRO.copy}</p>
          </Reveal>
          <Reveal delay={200}>
            <p className="intro__body">{INTRO.body}</p>
          </Reveal>
          <Reveal delay={260}>
            <div className="intro__actions">
              <Link href={INTRO.cta.href} className="link-line">
                {INTRO.cta.label}
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <span className="intro__signature" aria-hidden="true">
                HOROLOG · India
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal variant="wipe" delay={120} className="intro__figure">
          <figure>
            <div className="intro__img-wrap">
              <Image
                src="/images/editorial/photo/intro.jpg"
                alt="Photograph of a rose-gold Omega Constellation with a light champagne dial on a blue leather strap, against a dark faceted background."
                fill
                sizes="(max-width: 900px) 100vw, 42vw"
                className="intro__img"
              />
            </div>
            <figcaption className="intro__caption">
              <span>Plate 01</span>
              <span>Photograph · Omega Constellation · A study in quiet detail</span>
            </figcaption>
          </figure>
          <span className="intro__accent" aria-hidden="true" />
        </Reveal>
      </div>
    </section>
  );
}
