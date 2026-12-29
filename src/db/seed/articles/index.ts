import { articles } from "@/db/schema";
import { articleSubmissionSchema } from "@/lib/articles/schema";
import type { Seeder } from "../types";

import { padrinoGuides } from "./padrinos";
import { planningGuides } from "./planning";

export const starterGuides = [...padrinoGuides, ...planningGuides];

/**
 * Starter guides, always as drafts. An article that already exists is left
 * alone, so seeding again never overwrites an edit.
 */
export const articleSeeder: Seeder = {
  name: "starter guides",
  async run(db) {
    for (const guide of starterGuides) {
      const { locale, slug, translationKey, article } =
        articleSubmissionSchema.parse(guide);
      await db
        .insert(articles)
        .values({ locale, slug, translationKey, draft: article, source: "starter" })
        .onConflictDoNothing();
    }
  },
};
