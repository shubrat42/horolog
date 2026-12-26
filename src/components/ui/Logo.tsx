import Link from "next/link";
import { cn } from "@/lib/utils";
import { storeConfig } from "@/config/store";

export default function Logo({
  className,
  onClick,
  size = "default",
}: {
  className?: string;
  onClick?: () => void;
  size?: "default" | "large";
}) {
  return (
    <Link
      href="/"
      aria-label={`${storeConfig.storeName} — home`}
      className={cn("logo", size === "large" && "logo--lg", className)}
      onClick={onClick}
    >
      <svg
        className="logo__mark"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M6 5v22M26 5v22" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 16h20" stroke="var(--gold)" strokeWidth="1.5" />
        <path
          d="M3.5 5h5M3.5 27h5M23.5 5h5M23.5 27h5"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
      <span className="logo__rest">{storeConfig.logo.rest}</span>
    </Link>
  );
}
