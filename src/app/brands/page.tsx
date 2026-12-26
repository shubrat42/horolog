import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import BrandIndex from "@/components/products/BrandIndex";
import Button from "@/components/ui/Button";
import { brands } from "@/data/brands";

export const metadata: Metadata = {
  title: "Brands",
  description:
    "Discover the eight watchmaking houses in the HOROLOG portfolio — Rolex, Tissot, Titan, Seiko, Rado, Omega, Longines and Casio.",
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
      />

      <section className="brands-page section" aria-label="Brand directory">
        <div className="container">
          <BrandIndex brands={brands} />

          <div className="brands-section__foot">
            <p className="demo-note demo-note--light">
              Each house is shown with a photograph of one of its watches,
              chosen for clarity of design. Photograph credits appear on every
              piece page and brand page.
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
