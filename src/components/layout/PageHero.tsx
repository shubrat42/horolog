import Link from "next/link";
import type { ReactNode } from "react";
import Container from "@/components/ui/Container";

export interface Crumb {
  label: string;
  href?: string;
}

export default function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  note,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  crumbs?: Crumb[];
  note?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-hero">
      <Container>
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="page-hero__crumbs">
            <ol>
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${index}`}>
                    {crumb.href && !isLast ? (
                      <Link href={crumb.href}>{crumb.label}</Link>
                    ) : (
                      <span aria-current={isLast ? "page" : undefined}>
                        {crumb.label}
                      </span>
                    )}
                    {!isLast ? (
                      <span className="page-hero__crumb-sep" aria-hidden="true">
                        /
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}

        <div className="page-hero__grid">
          <div className="page-hero__lead">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="page-hero__title display">{title}</h1>
          </div>
          <div className="page-hero__aside">
            <div className="page-hero__intro">{intro}</div>
            {children}
          </div>
        </div>

        {note ? <div className="page-hero__note demo-note">{note}</div> : null}
      </Container>
    </header>
  );
}
