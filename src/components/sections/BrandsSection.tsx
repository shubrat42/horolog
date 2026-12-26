import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import BrandIndex from "@/components/products/BrandIndex";
import { brands } from "@/data/brands";
import { storeConfig } from "@/config/store";

const COPY = storeConfig.home.brands;

export default function BrandsSection() {
  return (
    <section className="brands-section section" aria-labelledby="brands-title">
      <div className="container">
        <SectionHeading
          id="brands-title"
          eyebrow={COPY.eyebrow}
          title={
            <>
              THE NAMES THAT
              <br />
              DEFINE TIME.
            </>
          }
          copy={
            <>
              <p>{COPY.copy}</p>
              <p className="section-heading__aside">
                Eight houses. One considered destination.
              </p>
            </>
          }
          className="brands-section__head"
        />

        <BrandIndex brands={brands} />

        <div className="brands-section__foot">
          <p className="demo-note demo-note--light">
            Brand names identify the watchmakers in this concept portfolio. No
            manufacturer partnership, authorisation or endorsement is implied.
            No manufacturer logos are used.
          </p>
          <Button href="/brands" variant="outline-dark" icon>
            Explore all brands
          </Button>
        </div>
      </div>
    </section>
  );
}
