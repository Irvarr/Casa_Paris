import type { ReactNode } from "react";

export default function VendorsLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-14">
      {children}
    </main>
  );
}
