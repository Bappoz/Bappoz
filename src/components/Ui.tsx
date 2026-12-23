import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export function ExternalLink({
  href,
  children,
  className = "out",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      className={className}
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noreferrer"
    >
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}
