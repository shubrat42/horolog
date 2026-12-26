import Link from "next/link";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container not-found__inner">
        <p className="eyebrow">Error 404</p>
        <p className="not-found__code display" aria-hidden="true">
          4<span>0</span>4
        </p>
        <h1 className="not-found__title display">THIS SECOND IS NOT ON THE DIAL.</h1>
        <p className="not-found__copy">
          The page you were looking for has moved, or it never existed. Return
          to the beginning, or browse the sample catalogue instead.
        </p>
        <div className="not-found__actions">
          <Button href="/" variant="dark" icon>
            Return home
          </Button>
          <Button href="/watches" variant="outline-dark" icon>
            Explore watches
          </Button>
        </div>
        <p className="not-found__small">
          Looking for something specific?{" "}
          <Link href="/contact">Contact the boutique team</Link>.
        </p>
      </div>
    </section>
  );
}
