import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { collections } from "@/data/collections";
import { getWatchesByCollection } from "@/data/watches";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore four curated watch collections — The Classics, Modern Icons, Automatic Masterpieces and Everyday Elegance — in the HOROLOG concept showcase.",
};

export default function CollectionsPage() {
  return (
    <>
      <PageHero
        eyebrow="The collections"
        title={
          <>
            FOUR WAYS
            <br />
            TO READ TIME.
          </>
        }
        intro={
          <p>
            A collection is a way of looking. Some begin with tradition, some
            with shape, some with the movement itself. These four paths bring
            the HOROLOG edit into focus.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Collections" },
        ]}
        note={storeConfig.shortDemoNotice}
      />

      <section className="collection-directory section" aria-label="All collections">
        <div className="container">
          {collections.map((collection, index) => {
            const pieces = getWatchesByCollection(collection.slug);
            return (
              <article
                key={collection.slug}
                className={cn(
                  "collection-feature",
                  index % 2 === 1 && "collection-feature--reverse"
                )}
              >
                <ScrollReveal variant="wipe" className="collection-feature__media">
                  <Link
                    href={`/collections/${collection.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={collection.image}
                      alt=""
                      fill
                      sizes="(max-width: 960px) 100vw, 56vw"
                      className="collection-feature__img"
                    />
                    <span className="collection-feature__badge">
                      Collection {collection.number}
                    </span>
                  </Link>
                </ScrollReveal>

                <ScrollReveal delay={120} className="collection-feature__copy">
                  <p className="collection-feature__num">
                    Collection {collection.number}
                  </p>
                  <h2 className="collection-feature__title display">
                    <Link href={`/collections/${collection.slug}`}>
                      {collection.name}
                    </Link>
                  </h2>
                  <p className="collection-feature__mood">{collection.mood}</p>
                  <p className="collection-feature__desc">
                    {collection.longDescription}
                  </p>
                  <div className="collection-feature__meta">
                    <span>
                      {pieces.length} {pieces.length === 1 ? "piece" : "pieces"} in this
                      showcase
                    </span>
                    <span>Curated by HOROLOG</span>
                  </div>
                  <Button
                    href={`/collections/${collection.slug}`}
                    variant="outline-dark"
                    icon
                  >
                    Discover collection
                  </Button>
                </ScrollReveal>
              </article>
            );
          })}

          <div className="collection-directory__foot">
            <p className="demo-note demo-note--light">
              Not sure where to begin? Browse the complete sample catalogue and
              use the filters to follow your own taste.
            </p>
            <Button href="/watches" variant="dark" icon>
              Explore all watches
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
