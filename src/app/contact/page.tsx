import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/layout/PageHero";
import EnquiryForm, { type WatchOption } from "@/components/contact/EnquiryForm";
import { getWatch, watches } from "@/data/watches";
import { storeConfig } from "@/config/store";

export const metadata: Metadata = {
  title: "Contact & Boutique",
  description:
    "Visit the HOROLOG gallery in Colaba, Mumbai, or send an enquiry about a piece in the collection. Private viewings daily, by appointment.",
};

interface ContactPageProps {
  searchParams: Promise<{ watch?: string | string[]; intent?: string | string[] }>;
}

const CONTACT = storeConfig.contact;

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const query = await searchParams;
  const watchSlug = typeof query.watch === "string" ? query.watch : "";
  const intent = typeof query.intent === "string" ? query.intent : "";
  const watch = watchSlug ? getWatch(watchSlug) : undefined;

  const watchOptions: WatchOption[] = watches.map((item) => ({
    slug: item.slug,
    label: `${item.brand} ${item.model.replace(" — Concept Study", "")} · ${item.sampleCode}`,
  }));

  const initialIntent =
    intent === "viewing"
      ? "Boutique visit"
      : watch
        ? "Product enquiry"
        : "General enquiry";

  return (
    <>
      <PageHero
        eyebrow="Visit & enquire"
        title={
          <>
            LET&apos;S TALK
            <br />
            TIME.
          </>
        }
        intro={
          <p>
            Ask about a piece, arrange a private viewing or simply start a
            conversation. Write to us below, call the gallery, or book an
            appointment for a quiet hour with the watch you have in mind.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
      />

      <section className="contact section" aria-label="Contact details and enquiry form">
        <div className="container contact__grid">
          <div className="contact__info">
            <div className="contact__block">
              <p className="label-meta">Boutique</p>
              <address>
                <p>{CONTACT.addressLine1}</p>
                <p>{CONTACT.addressLine2}</p>
                <p>{CONTACT.city}</p>
                <p>{CONTACT.country}</p>
              </address>
              <p className="contact__hint">{CONTACT.addressNote}</p>
            </div>

            <div className="contact__block">
              <p className="label-meta">Speak to us</p>
              <p className="contact__plain">
                {CONTACT.phone}
                <br />
                {CONTACT.email}
              </p>
            </div>

            <div className="contact__block">
              <p className="label-meta">Business hours</p>
              <dl className="contact__hours">
                {storeConfig.businessHours.map((entry) => (
                  <div key={entry.days}>
                    <dt>{entry.days}</dt>
                    <dd>{entry.hours}</dd>
                  </div>
                ))}
              </dl>
              <p className="contact__hint">{storeConfig.hoursNote}</p>
            </div>

            <figure className="contact__figure">
              <div className="contact__figure-img">
                <Image
                  src="/images/craft/photo/dial.jpg"
                  alt="Original render of the HOROLOG Concept Calibre: a steel and gold-tone case with a charcoal dial, gold baton markers and gold hands."
                  fill
                  sizes="(max-width: 960px) 100vw, 42vw"
                  className="contact__img"
                />
              </div>
              <figcaption>Original HOROLOG render · The Concept Calibre</figcaption>
            </figure>
          </div>

          <div className="contact__form-col">
            <EnquiryForm
              watchOptions={watchOptions}
              initialWatchSlug={watch?.slug ?? ""}
              initialIntent={initialIntent}
            />
          </div>
        </div>
      </section>
    </>
  );
}
