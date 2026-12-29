import { notFound } from "next/navigation";

/** Sends unknown URLs to the localized 404 instead of Next's default one. */
export default function CatchAll() {
  notFound();
}
