import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Reveal from "@/components/animations/ScrollReveal";

export default function SectionHeading({
  eyebrow,
  title,
  copy,
  id,
  tone = "light",
  align = "left",
  className,
  titleClassName,
  copyClassName,
}: {
  eyebrow?: string;
  title: ReactNode;
  copy?: ReactNode;
  id?: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
  copyClassName?: string;
}) {
  return (
    <div
      className={cn(
        "section-heading",
        `section-heading--${tone}`,
        align === "center" && "section-heading--center",
        className
      )}
    >
      <div className="section-heading__lead">
        {eyebrow ? (
          <Reveal>
            <p className="eyebrow">{eyebrow}</p>
          </Reveal>
        ) : null}
        <Reveal delay={eyebrow ? 80 : 0}>
          <h2 id={id} className={cn("section-heading__title display", titleClassName)}>
            {title}
          </h2>
        </Reveal>
      </div>
      {copy ? (
        <Reveal delay={180} className="section-heading__copy-wrap">
          <div className={cn("section-heading__copy", copyClassName)}>{copy}</div>
        </Reveal>
      ) : null}
    </div>
  );
}
