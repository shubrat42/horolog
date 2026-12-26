import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import BrandIndex from "@/components/products/BrandIndex";
import Button from "@/components/ui/Button";
import { brands } from "@/data/brands";
import { storeConfig } from "@/config/store";

export const metadata: Metadata = {
  title: "Brands",
  description:
    "Discover the eight watchmaking houses represented in the HOROLOG concept portfolio — Rolex, Tissot, Titan, Seiko, Rado, Omega, Longines and Casio.",
};

export default function BrandsPage() {
  return (
    <>
      <PageHero
        eyebrow="The world of watchmaking"
        title={
          <>
            THE NAMES THAT
            <br />
            DEFINE TIME.
          </>
        }
        intro={
          <p>
            Eight houses, each with its own idea of precision. Begin with a name
            you know, then follow the design story behind it.
          </p>
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Brands" },
        ]}
        note={storeConfig.shortDemoNotice}
      />

      <section className="brands-page section" aria-label="Brand directory">
        <div className="container">
          <BrandIndex brands={brands} />

          <div className="brands-section__foot">
            <p className="demo-note demo-note--light">
              The houses are presented as part of a concept portfolio for a
              multi-brand retailer. No official dealership, partnership,
              sponsorship or manufacturer endorsement is claimed. All brand
              names are set typographically; no manufacturer logos are used.
            </p>
            <Button href="/watches" variant="outline-dark" icon>
              Explore all watches
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
