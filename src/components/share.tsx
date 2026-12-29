"use client";

import { useState } from "react";

import { button } from "@/components/ui";
import { useMessages } from "@/i18n/client";

/** Opens WhatsApp with the message ready; the sender picks who gets it. */
export function WhatsAppLink({
  text,
  compact = false,
  label,
}: {
  text: string;
  compact?: boolean;
  label?: string;
}) {
  const t = useMessages("common");
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={compact ? t.shareWhatsApp : undefined}
      className={compact ? button.quiet : button.secondary}
    >
      {compact ? "WhatsApp" : (label ?? t.shareWhatsApp)}
    </a>
  );
}

export function CopyButton({
  value,
  label,
  prominent = false,
}: {
  value: string;
  label?: string;
  prominent?: boolean;
}) {
  const t = useMessages("common");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Older browsers block the clipboard; a prompt still lets them copy it.
      window.prompt(t.copyLink, value);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={prominent ? button.secondary : button.quiet}
    >
      <span aria-live="polite">{copied ? t.copied : (label ?? t.copyLink)}</span>
    </button>
  );
}
