import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Info } from "lucide-react";
import Button from "@/components/ui/Button";
import ProductGallery from "@/components/products/ProductGallery";
import { ProductPurchasePanel } from "@/components/cart/AddToCartButton";
import { watchPhotoCredits } from "@/data/photoCredits";
import ProductGrid from "@/components/products/ProductGrid";
import { getCollection } from "@/data/collections";
import { getWatch, getRelatedWatches, watches } from "@/data/watches";
import { formatINR } from "@/lib/utils";
import { storeConfig } from "@/config/store";

interface WatchPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return watches.map((watch) => ({ slug: watch.slug }));
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const watch = getWatch(slug);
  if (!watch) return { title: "Watch not found" };
  return {
    title: `${watch.brand} ${watch.model}`,
    description: watch.description,
    openGraph: {
      title: `${watch.brand} ${watch.model} · ${storeConfig.storeName}`,
      description: watch.description,
      images: [{ url: watch.images[0].src }],
    },
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { slug } = await params;
  const watch = getWatch(slug);
  if (!watch) notFound();

  const collection = getCollection(watch.collection);
  const related = getRelatedWatches(watch, 4);
  const [modelMain, modelSub] = watch.model.split(" — ");
  const photoCredit = watchPhotoCredits[watch.slug];

  const keyFacts: Array<[string, string]> = [
    ["Movement", watch.movement],
    ["Case material", watch.caseMaterial],
    ["Case diameter", watch.caseDiameter],
    ["Strap", watch.strapMaterial],
    ["Water resistance", watch.waterResistance],
    ["Catalogue ref.", `${watch.sampleCode} (sample code)`],
  ];

  return (
    <article className="pdp">
      <div className="container">
        <nav aria-label="Breadcrumb" className="crumbs pdp__crumbs">
          <ol>
            <li>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
            </li>
            <li>
              <Link href="/watches">Watches</Link>
              <span aria-hidden="true">/</span>
            </li>
            <li>
              <Link href={`/brands/${watch.brandSlug}`}>{watch.brand}</Link>
              <span aria-hidden="true">/</span>
            </li>
            <li>
              <span aria-current="page">{modelMain}</span>
            </li>
          </ol>
        </nav>

        <div className="pdp__grid">
          <div className="pdp__gallery">
            <ProductGallery images={watch.images} title={`${watch.brand} ${modelMain}`} />
            <p className="pdp__gallery-note">
              Photographs of the real watch, credited to the photographer. Sample
              catalogue — verify before purchase.
            </p>
          </div>

          <div className="pdp__info">
            <div className="pdp__info-sticky">
              <p className="eyebrow pdp__eyebrow">
                <Link href={`/brands/${watch.brandSlug}`}>{watch.brand}</Link>
                {collection ? (
                  <>
                    <span className="pdp__eyebrow-sep" aria-hidden="true">
                      ·
                    </span>
                    <Link href={`/collections/${collection.slug}`}>{collection.name}</Link>
                  </>
                ) : null}
              </p>

              <h1 className="pdp__title">
                <span>{modelMain}</span>
                {modelSub ? <em>{modelSub}</em> : null}
              </h1>

              <div className="pdp__price-row">
                <span className="pdp__price">{formatINR(watch.price)}</span>
                <span className="pdp__price-note">Sample price · INR</span>
              </div>

              <p className="pdp__desc">{watch.description}</p>

              <ProductPurchasePanel slug={watch.slug} />

              <div className="pdp__actions pdp__actions--secondary">
                <Button href={`/contact?watch=${watch.slug}`} variant="outline-dark" icon>
                  Enquire about this piece
                </Button>
                <Link
                  href={`/contact?watch=${watch.slug}&intent=viewing`}
                  className="link-line"
                >
                  Arrange a boutique viewing
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              <p className="pdp__checkout-note">
                Demo checkout only. No payment is taken, no watch is reserved or
                shipped, and all prices are illustrative sample data.
              </p>

              <dl className="pdp__facts">
                {keyFacts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="pdp__sample-note">
                Sample data for demonstration. Not verified manufacturer
                specifications.
              </p>

              <div className="pdp__notice">
                <Info size={17} strokeWidth={1.4} aria-hidden="true" />
                <p>
                  {watch.imageNote}
                  {photoCredit?.sourceUrl ? (
                    <>
                      {" "}
                      <a
                        className="pdp__credit-link"
                        href={photoCredit.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Photo source
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="pdp-specs section" aria-labelledby="pdp-specs-title">
        <div className="container pdp-specs__grid">
          <div className="pdp-specs__lead">
            <p className="eyebrow">Illustrative specification</p>
            <h2 id="pdp-specs-title" className="pdp-specs__title display">
              THE DETAILS,
              <br />
              ON PAPER.
            </h2>
            <p className="pdp-specs__note">
              A real retailer should replace this table with verified
              manufacturer data and approved product copy before publishing.
            </p>
          </div>

          <div className="pdp-specs__table-wrap">
            <table className="spec-table">
              <caption className="sr-only">
                Illustrative sample specification for {watch.brand} {watch.model}. All
                values are sample data.
              </caption>
              <tbody>
                {watch.specifications.map((spec) => (
                  <tr key={spec.label}>
                    <th scope="row">{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Catalogue reference</th>
                  <td>{watch.sampleCode} · internal sample code</td>
                </tr>
                <tr>
                  <th scope="row">Availability</th>
                  <td>{watch.availabilityLabel} · not a stock indication</td>
                </tr>
              </tbody>
            </table>
            <p className="pdp-specs__fine">
              HOROLOG is a concept showcase. It is not affiliated with, authorised
              by or endorsed by {watch.brand}. The brand name is used only to
              identify the watchmaking house referenced by this design study.
            </p>
          </div>
        </div>
      </section>

      <section className="pdp-related section" aria-labelledby="related-title">
        <div className="container">
          <div className="pdp-related__head">
            <div>
              <p className="eyebrow">Continue the study</p>
              <h2 id="related-title" className="pdp-related__title display">
                YOU MAY ALSO CONSIDER.
              </h2>
            </div>
            <Button href="/watches" variant="outline-dark" icon>
              Back to all watches
            </Button>
          </div>
          <ProductGrid watches={related} columns={4} />
        </div>
      </section>
    </article>
  );
}
