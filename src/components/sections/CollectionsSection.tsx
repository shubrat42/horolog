import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { collections } from "@/data/collections";
import { storeConfig } from "@/config/store";

const COPY = storeConfig.home.collections;

export default function CollectionsSection() {
  return (
    <section className="collections section" aria-labelledby="collections-title">
      <div className="container">
        <SectionHeading
          id="collections-title"
          eyebrow={COPY.eyebrow}
          title={
            <>
              CURATED FOR
              <br />
              EVERY MOMENT.
            </>
          }
          copy={
            <p>
              Four ways into watchmaking. Start with how you want a watch to
              feel, and let the collection lead you from there.
            </p>
          }
          className="collections__head"
        />

        <div className="collections__grid">
          {collections.map((collection, index) => (
            <ScrollReveal
              as="article"
              key={collection.slug}
              className="collection-card"
              delay={index * 70}
            >
              <Link
                href={`/collections/${collection.slug}`}
                className="collection-card__media"
                tabIndex={-1}
                aria-hidden="true"
              >
                <Image
                  src={collection.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="collection-card__img"
                />
                <span className="collection-card__badge">
                  Collection {collection.number}
                </span>
              </Link>

              <div className="collection-card__body">
                <p className="collection-card__mood">{collection.mood}</p>
                <h3 className="collection-card__name">
                  <Link href={`/collections/${collection.slug}`}>
                    {collection.name}
                  </Link>
                </h3>
                <p className="collection-card__desc">{collection.shortDescription}</p>
                <Link
                  href={`/collections/${collection.slug}`}
                  className="collection-card__link"
                  aria-label={`Discover ${collection.name}`}
                >
                  Discover collection
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
