"use client";

import { useActionState } from "react";

import { button, FormError, FormSuccess } from "@/components/ui";
import { syncCatalogAction } from "@/lib/admin/actions";

export function SyncButton() {
  const [state, action, pending] = useActionState(syncCatalogAction, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <button type="submit" disabled={pending} className={button.primary}>
        {pending ? "Copying…" : "Copy from Shopify now"}
      </button>
      <FormError>{state.error}</FormError>
      <FormSuccess>{state.message}</FormSuccess>
    </form>
  );
}
