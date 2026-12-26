import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/products/ProductGrid";
import { getFeaturedWatches } from "@/data/watches";
import { storeConfig } from "@/config/store";

const COPY = storeConfig.home.featured;

export default function FeaturedWatchesSection() {
  const featured = getFeaturedWatches();

  return (
    <section className="featured section" aria-labelledby="featured-title">
      <div className="container">
        <SectionHeading
          id="featured-title"
          eyebrow={COPY.eyebrow}
          title={
            <>
              A STUDY IN
              <br />
              TIMELESS DESIGN.
            </>
          }
          copy={<p>{COPY.copy}</p>}
          className="featured__head"
        />

        <ProductGrid watches={featured} columns={4} className="featured__grid" />

        <div className="featured__foot">
          <p className="demo-note demo-note--light">
            All pieces, prices and specifications shown are illustrative sample
            data for a frontend showcase — not current retail offers.
          </p>
          <Button href="/watches" variant="outline-dark" icon>
            View all watches
          </Button>
        </div>
      </div>
    </section>
  );
}
