import Image from "next/image";
import Reveal from "@/components/animations/ScrollReveal";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

const COPY = storeConfig.home.craftsmanship;

const CRAFT_IMAGES = [
  {
    src: "/images/craft/photo/movement.jpg",
    label: "The movement",
    alt: "Concept render of the HOROLOG watch: the bezel, dial and hands float free while the exposed movement shows its gears, jewels and bridges.",
  },
  {
    src: "/images/craft/photo/dial.jpg",
    label: "Dial finishing",
    alt: "Close-up concept render of the HOROLOG watch dial: charcoal sunburst finish, applied gold-tone indices, faceted hands and a fluted champagne-gold bezel.",
  },
  {
    src: "/images/craft/photo/crown.jpg",
    label: "Crown and case",
    alt: "Concept render of the HOROLOG watch at three-quarter view with its crown drawn out from the steel case, stem visible, beside the fluted gold bezel.",
  },
  {
    src: "/images/craft/photo/bracelet.jpg",
    label: "Bracelet construction",
    alt: "Rear concept render of the HOROLOG watch showing its brushed steel and gold bracelet loop and clasp, with the gold rotor visible through the exhibition caseback.",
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
