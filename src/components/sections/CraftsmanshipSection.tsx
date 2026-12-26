import Image from "next/image";
import Reveal from "@/components/animations/ScrollReveal";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

const COPY = storeConfig.home.craftsmanship;

const CRAFT_IMAGES = [
  {
    src: "/images/craft/movement.jpg",
    label: "The movement",
    alt: "Concept image of an exploded automatic watch with the dial, movement, case ring and crown layered apart in warm gold light.",
  },
  {
    src: "/images/craft/dial.jpg",
    label: "Dial finishing",
    alt: "Concept image of a champagne dial with a gold-tone bezel, applied indices and slender hands on a dark studio background.",
  },
  {
    src: "/images/craft/crown.jpg",
    label: "Crown and case",
    alt: "Concept image of a watch with the bezel and inner dial lifted above the steel case to reveal the winding crown.",
  },
  {
    src: "/images/craft/bracelet.jpg",
    label: "Strap construction",
    alt: "Concept image of a dark brown leather strap, polished steel case and champagne dial.",
  },
];

export default function CraftsmanshipSection() {
  return (
    <section className="craft section" aria-labelledby="craft-title">
      <div className="container craft__grid">
        <div className="craft__copy">
          <Reveal>
            <p className="eyebrow eyebrow--light">{COPY.eyebrow}</p>
          </Reveal>
          <Reveal delay={70}>
            <h2 id="craft-title" className="craft__title display">
              BEHIND
              <br />
              EVERY SECOND.
            </h2>
          </Reveal>
          <Reveal delay={130}>
            <p className="craft__body">{COPY.copy}</p>
          </Reveal>
          <Reveal delay={190}>
            <p className="craft__statement">
              Precision is not a feature.
              <br />
              It is a habit.
            </p>
          </Reveal>
        </div>

        <div className="craft__mosaic">
          {CRAFT_IMAGES.map((image, index) => (
            <ScrollReveal
              as="figure"
              key={image.label}
              variant="wipe"
              delay={index * 50}
              className={cn("craft__item", `craft__item--${index + 1}`)}
            >
              <div className="craft__img-wrap">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 900px) 50vw, 30vw"
                  className="craft__img"
                />
              </div>
              <figcaption className="craft__caption">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{image.label}</span>
              </figcaption>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
