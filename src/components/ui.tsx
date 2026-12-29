import type { ReactNode } from "react";

/** Shared control styles. 48px minimum height keeps every control tappable. */
const buttonBase =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2.5 text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45";

export const button = {
  primary: `${buttonBase} bg-brand-primary text-white hover:bg-brand-primary-strong`,
  accent: `${buttonBase} bg-brand-accent text-white hover:bg-brand-accent-strong`,
  secondary: `${buttonBase} border border-brand-primary/30 bg-brand-bg text-brand-primary hover:border-brand-primary hover:bg-brand-secondary`,
  danger: `${buttonBase} bg-brand-danger text-white hover:opacity-90`,
  quiet:
    "inline-flex min-h-10 cursor-pointer items-center rounded-full px-3 text-sm text-brand-text-light transition-colors hover:bg-brand-secondary hover:text-brand-text",
  link: "cursor-pointer font-semibold text-brand-accent underline decoration-brand-accent/40 underline-offset-4 transition-colors hover:decoration-brand-accent",
} as const;

export const field =
  "min-h-12 w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-2.5 text-base outline-none transition-colors hover:border-brand-primary/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20";

export const card =
  "rounded-card border border-brand-border bg-brand-surface p-6";

export const label = "text-sm font-semibold text-brand-text";

export function Field({
  id,
  label: text,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1.5 text-sm text-brand-text-light">{hint}</p> : null}
    </div>
  );
}

export function FormError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm font-semibold text-brand-danger">
      {children}
    </p>
  );
}

export function FormSuccess({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="status" className="text-sm font-semibold text-brand-success">
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-card border border-dashed border-brand-border bg-brand-surface p-8 text-center">
      {title ? <h2 className="text-xl">{title}</h2> : null}
      <div className={`text-brand-text-light ${title ? "mt-2" : ""}`}>{children}</div>
    </div>
  );
}
