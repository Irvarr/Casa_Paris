import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/env";
import { pageUrls, publicPages } from "@/lib/seo/site-map";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await publicPages()).flatMap((page) => {
    const versions = pageUrls(page);
    const languages = Object.fromEntries(
      versions.map((version) => [version.locale, absoluteUrl(version.path)]),
    );
    return versions.map((version) => ({
      url: absoluteUrl(version.path),
      lastModified: page.updatedAt,
      alternates: { languages },
    }));
  });
}
