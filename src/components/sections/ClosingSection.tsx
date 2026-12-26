import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Reveal from "@/components/animations/ScrollReveal";
import { storeConfig } from "@/config/store";

const COPY = storeConfig.home.closing;
const CONTACT = storeConfig.contact;

export default function ClosingSection() {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing__bg" aria-hidden="true">
        <Image
          src="/images/editorial/photo/boutique.jpg"
          alt=""
          fill
          sizes="100vw"
          className="closing__bg-img"
        />
      </div>
      <div className="closing__scrim" aria-hidden="true" />

      <div className="container closing__inner">
        <div className="closing__main">
          <Reveal>
            <p className="eyebrow eyebrow--light">{COPY.eyebrow}</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="closing-title" className="closing__title display">
              TIME,
              <br />
              WELL SPENT.
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="closing__copy">{COPY.copy}</p>
          </Reveal>
          <Reveal delay={200}>
            <div className="closing__ctas">
              <Button href="/contact" variant="light" icon>
                Plan your visit
              </Button>
              <Link href="/watches" className="link-line link-line--light">
                Explore the collection
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="closing__info">
          <div className="closing__info-item">
            <span className="label-meta">Boutique</span>
            <p>
              {CONTACT.addressLine1}
              <br />
              {CONTACT.addressLine2}
              <br />
              {CONTACT.city}
            </p>
          </div>
          <div className="closing__info-item">
            <span className="label-meta">By appointment</span>
            <p>
              {storeConfig.businessHours[0].days}
              <br />
              {storeConfig.businessHours[0].hours}
              <br />
              {storeConfig.businessHours[1].days}: {storeConfig.businessHours[1].hours}
            </p>
          </div>
          <div className="closing__info-item">
            <span className="label-meta">Enquiries</span>
            <p>
              {CONTACT.phone}
              <br />
              {CONTACT.email}
            </p>
          </div>
        </div>

        <p className="closing__placeholder-note">
          Contact details shown are placeholders for this concept showcase.
        </p>
      </div>
    </section>
  );
}
