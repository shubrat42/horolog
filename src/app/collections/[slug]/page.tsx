import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import CatalogueBrowser from "@/components/products/CatalogueBrowser";
import { collections, getCollection } from "@/data/collections";
import { getWatchesByCollection } from "@/data/watches";
import { collectionPhotoCredits, creditLine } from "@/data/photoCredits";
import { storeConfig } from "@/config/store";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) return { title: "Collection not found" };
  return {
    title: collection.name,
    description: collection.shortDescription,
    openGraph: {
      title: `${collection.name} · ${storeConfig.storeName}`,
      description: collection.shortDescription,
      images: [{ url: collection.image }],
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();

  const pieces = getWatchesByCollection(collection.slug);
  const photoCredit = collectionPhotoCredits[collection.slug];
  const is3dRender = photoCredit?.source === "HOROLOG original";
  const currentIndex = collections.findIndex((item) => item.slug === collection.slug);
  const previous = collections[(currentIndex - 1 + collections.length) % collections.length];
  const next = collections[(currentIndex + 1) % collections.length];

  return (
    <>
      <PageHero
        eyebrow={`Collection ${collection.number}`}
        title={collection.name}
        intro={<p>{collection.longDescription}</p>}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/collections" },
          { label: collection.name },
        ]}
        note={storeConfig.shortDemoNotice}
      >
        <p className="page-hero__meta">
          {pieces.length} sample {pieces.length === 1 ? "piece" : "pieces"} · {collection.mood}
        </p>
      </PageHero>

      <div className="container collection-banner-wrap">
        <figure className="collection-banner">
          <Image
            src={collection.image}
            alt={collection.imageAlt}
            fill
            priority
            sizes="(max-width: 1600px) 100vw, 1560px"
            className="collection-banner__img"
          />
          <figcaption className="collection-banner__caption">
            <span>HOROLOG Collections</span>
            <span>
              {collection.number} — {collection.mood}
            </span>
          </figcaption>
        </figure>
        {photoCredit ? (
          <p className="collection-credit">
            {is3dRender
              ? "Original HOROLOG 3D render"
              : `Photograph: ${creditLine(photoCredit)}`}
          </p>
        ) : null}
      </div>

      <section className="catalogue-section section" aria-labelledby="collection-pieces-title">
        <div className="container">
          <div className="catalogue-section__head">
            <div>
              <p className="eyebrow">Inside the collection</p>
              <h2 id="collection-pieces-title" className="catalogue-section__title display">
                PIECES TO CONSIDER.
              </h2>
            </div>
            <p className="catalogue-section__intro">
              Filter by house, price, movement, category or strap. Every control
              works on the local sample catalogue.
            </p>
          </div>

          <CatalogueBrowser
            items={pieces}
            showSearch={false}
            idPrefix={`collection-${collection.slug}`}
            columns={3}
          />
        </div>
      </section>

      <nav className="container collection-nav" aria-label="Collection navigation">
        <Link href={`/collections/${previous.slug}`} className="collection-nav__link">
          <span className="collection-nav__dir">
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" /> Previous collection
          </span>
          <span className="collection-nav__name display">{previous.name}</span>
        </Link>
        <Link
          href={`/collections/${next.slug}`}
          className="collection-nav__link collection-nav__link--next"
        >
          <span className="collection-nav__dir">
            Next collection
            <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="collection-nav__name display">{next.name}</span>
        </Link>
      </nav>
    </>
  );
}
