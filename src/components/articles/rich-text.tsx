import { Fragment } from "react";

import { Link } from "@/i18n/client";
import { parseInline } from "@/lib/articles/inline";

const linkStyle =
  "font-semibold text-brand-accent underline decoration-brand-accent/40 underline-offset-4 hover:decoration-brand-accent";

export function RichText({ children }: { children: string }) {
  return parseInline(children).map((part, index) => {
    switch (part.type) {
      case "strong":
        return <strong key={index}>{part.text}</strong>;
      case "em":
        return <em key={index}>{part.text}</em>;
      case "link":
        return part.href.startsWith("/") ? (
          <Link key={index} href={part.href} className={linkStyle}>
            {part.text}
          </Link>
        ) : (
          <a key={index} href={part.href} rel="noopener" className={linkStyle}>
            {part.text}
          </a>
        );
      default:
        return <Fragment key={index}>{part.text}</Fragment>;
    }
  });
}
