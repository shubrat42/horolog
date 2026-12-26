import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import CatalogueBrowser from "@/components/products/CatalogueBrowser";
import { watches } from "@/data/watches";
import { storeConfig } from "@/config/store";

export const metadata: Metadata = {
  title: "All Watches",
  description:
    "Browse the HOROLOG sample catalogue of 12 illustrative timepieces. Search and filter by brand, category, movement, price and strap.",
};

export default function WatchesPage() {
  return (
    <>
      <PageHero
        eyebrow="The HOROLOG catalogue"
        title={
          <>
            EVERY SECOND,
            <br />
            CONSIDERED.
          </>
        }
        intro={
          <p>
            Twelve illustrative pieces across eight watchmaking houses. Search
            by name or detail, refine the selection, and open any piece to study
            it more closely.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "All Watches" },
        ]}
        note={storeConfig.demoNotice}
      />

      <section className="catalogue-section section" aria-labelledby="catalogue-title">
        <div className="container">
          <div className="catalogue-section__head">
            <div>
              <p className="eyebrow">Search &amp; refine</p>
              <h2 id="catalogue-title" className="catalogue-section__title display">
                THE FULL COLLECTION.
              </h2>
            </div>
            <p className="catalogue-section__intro">
              Filters work locally and update the grid instantly. Add pieces to
            your bag for the demo checkout — no payment is taken.
            </p>
          </div>

          <CatalogueBrowser items={watches} showSearch idPrefix="catalogue" columns={3} />
        </div>
      </section>
    </>
  );
}
