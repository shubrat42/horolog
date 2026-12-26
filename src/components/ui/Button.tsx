import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "light" | "dark" | "outline-light" | "outline-dark" | "gold";

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: boolean;
}

type LinkProps = BaseProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
  type?: never;
  disabled?: never;
};

type NativeButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    href?: undefined;
    external?: never;
  };

type Props = LinkProps | NativeButtonProps;

export default function Button(props: Props) {
  const { children, variant = "dark", className, icon = false } = props;
  const classes = cn("btn", `btn--${variant}`, className);
  const content = (
    <>
      <span>{children}</span>
      {icon ? <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" /> : null}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a
          href={props.href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          onClick={props.onClick}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes} onClick={props.onClick}>
        {content}
      </Link>
    );
  }

  const {
    children: _children,
    variant: _variant,
    className: _className,
    icon: _icon,
    href: _href,
    external: _external,
    ...rest
  } = props;

  return (
    <button className={classes} {...rest}>
      {content}
    </button>
  );
}
