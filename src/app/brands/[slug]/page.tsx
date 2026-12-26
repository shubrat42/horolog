import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Button from "@/components/ui/Button";
import BrandWatches from "@/components/products/BrandWatches";
import { brands, getBrand } from "@/data/brands";
import { collections, getCollection } from "@/data/collections";
import { getWatchesByBrand } from "@/data/watches";
import { creditLine, watchPhotoCredits } from "@/data/photoCredits";
import { storeConfig } from "@/config/store";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return brands.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) return { title: "Brand not found" };
  return {
    title: brand.name,
    description: brand.intro,
    openGraph: {
      title: `${brand.name} · ${storeConfig.storeName}`,
      description: brand.intro,
      images: [{ url: brand.image }],
    },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) notFound();

  const pieces = getWatchesByBrand(brand.slug);
  const heroCredit = pieces[0] ? watchPhotoCredits[pieces[0].slug] : undefined;
  const relatedSlugs = Array.from(new Set(pieces.map((watch) => watch.collection)));
  const relatedCollections = relatedSlugs
    .map((collectionSlug) => getCollection(collectionSlug))
    .filter((collection): collection is NonNullable<typeof collection> => Boolean(collection));

  return (
    <>
      <section className="brand-hero" aria-labelledby="brand-title">
        <div className="container">
          <nav aria-label="Breadcrumb" className="crumbs">
            <ol>
              <li>
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
              </li>
              <li>
                <Link href="/brands">Brands</Link>
                <span aria-hidden="true">/</span>
              </li>
              <li>
                <span aria-current="page">{brand.name}</span>
              </li>
            </ol>
          </nav>

          <div className="brand-hero__grid">
            <div className="brand-hero__copy">
              <p className="eyebrow">
                {brand.origin} · {brand.discipline}
              </p>
              <h1 id="brand-title" className="brand-hero__title display">
                {brand.name}
              </h1>
              <p className="brand-hero__lede">{brand.intro}</p>
              <p className="brand-hero__body">{brand.longIntro}</p>

              <dl className="brand-hero__signature">
                <dt className="label-meta">Signature notes</dt>
                <dd>{brand.signature}</dd>
              </dl>

              <div className="brand-hero__actions">
                <Button href="#pieces" variant="dark" icon>
                  View pieces
                </Button>
                <Link href="/brands" className="link-line">
                  <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                  Back to all brands
                </Link>
              </div>
            </div>

            <figure className="brand-hero__figure">
              <div className="brand-hero__img-wrap">
                <Image
                  src={brand.image}
                  alt={brand.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 960px) 100vw, 46vw"
                  className="brand-hero__img"
                />
                <span className="brand-hero__figure-label" aria-hidden="true">
                  {brand.name} · In the showcase
                </span>
              </div>
              <figcaption>
                {heroCredit ? `Photograph: ${creditLine(heroCredit)}. ` : ""}
                Not an official {brand.name} photograph.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="pieces" className="brand-pieces section" aria-labelledby="brand-pieces-title">
        <div className="container">
          <div className="brand-pieces__head">
            <div>
              <p className="eyebrow">The {brand.name} selection</p>
              <h2 id="brand-pieces-title" className="brand-pieces__title display">
                PIECES TO EXPLORE.
              </h2>
            </div>
            <p className="brand-pieces__intro">
              {pieces.length} illustrative {pieces.length === 1 ? "concept" : "concepts"} from
              the HOROLOG sample catalogue. Each is a design study, not an
              official manufacturer listing.
            </p>
          </div>

          <BrandWatches watches={pieces} />

          <p className="demo-note demo-note--light brand-pieces__note">
            Prices, specifications and availability labels are sample data. Brand
            names identify the design direction only. No dealership or official
            partnership is claimed.
          </p>
        </div>
      </section>

      {relatedCollections.length > 0 ? (
        <section className="brand-related section" aria-labelledby="brand-related-title">
          <div className="container">
            <div className="brand-related__head">
              <div>
                <p className="eyebrow">Related collections</p>
                <h2 id="brand-related-title" className="brand-related__title display">
                  CONTINUE EXPLORING.
                </h2>
              </div>
              <Link href="/collections" className="link-line">
                All collections
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            <div className="brand-related__grid">
              {relatedCollections.map((collection) => (
                <Link
                  key={collection.slug}
                  href={`/collections/${collection.slug}`}
                  className="related-collection"
                >
                  <span className="related-collection__media">
                    <Image
                      src={collection.image}
                      alt=""
                      fill
                      sizes="(max-width: 700px) 100vw, 50vw"
                      className="related-collection__img"
                    />
                  </span>
                  <span className="related-collection__body">
                    <span className="related-collection__num">
                      Collection {collection.number}
                    </span>
                    <span className="related-collection__name display">
                      {collection.name}
                    </span>
                    <span className="related-collection__desc">
                      {collection.shortDescription}
                    </span>
                    <span className="related-collection__link">
                      Discover collection
                      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="container">
        <p className="demo-note demo-note--light brand-page__disclaimer">
          {brand.name} is a trademark of its respective owner. It is referenced
          here only to identify the watchmaking house discussed in this concept
          demonstration. {storeConfig.shortDemoNotice}
        </p>
      </div>
    </>
  );
}
