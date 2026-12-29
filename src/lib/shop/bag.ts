"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";

export interface BagLine {
  variantId: string;
  quantity: number;
}

const KEY = "casa-bag";
const CHANGED = "casa-bag-changed";
export const MAX_QUANTITY = 20;

/** Only ids and quantities are kept: prices always come fresh from the catalog. */
const bagSchema = z
  .array(
    z.object({
      variantId: z.string().regex(/^\d{1,20}$/),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  )
  .max(40);

const empty: BagLine[] = [];
let cache: { raw: string | null; lines: BagLine[] } = { raw: null, lines: empty };

function read(): BagLine[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Private browsing can block storage; the bag is then just empty.
  }
  if (raw === cache.raw) return cache.lines;
  let lines = empty;
  try {
    lines = bagSchema.parse(JSON.parse(raw ?? "[]"));
  } catch {
    lines = empty;
  }
  cache = { raw, lines };
  return lines;
}

function write(lines: BagLine[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** Sets how many of one item are in the bag. Zero removes it. */
export function withQuantity(
  lines: BagLine[],
  variantId: string,
  quantity: number,
): BagLine[] {
  const capped = Math.min(Math.max(0, Math.trunc(quantity)), MAX_QUANTITY);
  if (capped === 0) return lines.filter((line) => line.variantId !== variantId);
  if (!lines.some((line) => line.variantId === variantId)) {
    return [...lines, { variantId, quantity: capped }];
  }
  return lines.map((line) =>
    line.variantId === variantId ? { variantId, quantity: capped } : line,
  );
}

export function setBagQuantity(variantId: string, quantity: number) {
  write(withQuantity(read(), variantId, quantity));
}

export function addToBag(variantId: string) {
  const current = read().find((line) => line.variantId === variantId)?.quantity ?? 0;
  setBagQuantity(variantId, current + 1);
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Null while rendering on the server, where the bag can't be known. */
export function useBag(): BagLine[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
