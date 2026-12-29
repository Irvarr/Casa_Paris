import "server-only";
import { and, count, desc, eq, isNotNull, max, sql, sum } from "drizzle-orm";

import { getDb } from "@/db";
import {
  articles,
  parties,
  products,
  quizVersions,
  quizzes,
  registryClaims,
  registryItems,
  subscribers,
  vendorInquiries,
  vendors,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { quizContentSchema, type QuizContent } from "@/lib/quiz/schema";

export interface ContentRow {
  id: string;
  title: string;
  slug: string;
  locale: "en" | "es";
  translationKey: string | null;
  /** "changed" means live, with a newer draft waiting. */
  state: "draft" | "live" | "changed";
  updatedAt: Date;
}

export async function listAllArticles(db: Db = getDb()): Promise<ContentRow[]> {
  const rows = await db
    .select({
      id: articles.id,
      title: sql<string>`${articles.draft}->>'title'`,
      slug: articles.slug,
      locale: articles.locale,
      translationKey: articles.translationKey,
      isLive: sql<boolean>`${articles.live} is not null`,
      isCurrent: sql<boolean>`${articles.live} = ${articles.draft}`,
      updatedAt: articles.updatedAt,
    })
    .from(articles)
    .orderBy(articles.translationKey, articles.locale);
  return rows.map(({ isLive, isCurrent, ...row }) => ({
    ...row,
    state: !isLive ? "draft" : isCurrent ? "live" : "changed",
  }));
}

export async function listAllQuizzes(db: Db = getDb()): Promise<ContentRow[]> {
  const rows = await db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      slug: quizzes.slug,
      locale: quizzes.locale,
      translationKey: quizzes.translationKey,
      status: quizzes.status,
      publishedVersion: quizzes.publishedVersion,
      latest: max(quizVersions.version),
      updatedAt: quizzes.updatedAt,
    })
    .from(quizzes)
    .innerJoin(quizVersions, eq(quizVersions.quizId, quizzes.id))
    .groupBy(quizzes.id)
    .orderBy(quizzes.translationKey, quizzes.locale);
  return rows.map(({ status, publishedVersion, latest, ...row }) => ({
    ...row,
    state:
      status !== "published" ? "draft" : publishedVersion === latest ? "live" : "changed",
  }));
}

export async function getArticleDraft(id: string, db: Db = getDb()) {
  const [row] = await db.select().from(articles).where(eq(articles.id, id));
  return row ?? null;
}

export async function getLatestQuiz(id: string, db: Db = getDb()) {
  const [row] = await db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      subtitle: quizzes.subtitle,
      locale: quizzes.locale,
      version: quizVersions.version,
      content: quizVersions.content,
    })
    .from(quizzes)
    .innerJoin(quizVersions, eq(quizVersions.quizId, quizzes.id))
    .where(eq(quizzes.id, id))
    .orderBy(desc(quizVersions.version))
    .limit(1);
  return row ?? null;
}

/** Makes the newest version live, after checking it still fits the contract. */
export async function publishQuiz(id: string, db: Db = getDb()): Promise<boolean> {
  const latest = await getLatestQuiz(id, db);
  if (!latest) return false;
  quizContentSchema.parse(latest.content) satisfies QuizContent;
  const now = new Date();
  await db
    .update(quizzes)
    .set({
      status: "published",
      publishedVersion: latest.version,
      publishedAt: sql`coalesce(${quizzes.publishedAt}, ${now.toISOString()}::timestamptz)`,
      updatedAt: now,
    })
    .where(eq(quizzes.id, id));
  return true;
}

export async function unpublishQuiz(id: string, db: Db = getDb()): Promise<void> {
  await db.update(quizzes).set({ status: "draft" }).where(eq(quizzes.id, id));
}

export async function listAllVendors(db: Db = getDb()) {
  const [rows, inquiries] = await Promise.all([
    db.select().from(vendors).orderBy(vendors.status, desc(vendors.createdAt)),
    db
      .select({ vendorId: vendorInquiries.vendorId, count: count() })
      .from(vendorInquiries)
      .where(isNotNull(vendorInquiries.sentAt))
      .groupBy(vendorInquiries.vendorId),
  ]);
  const counts = new Map(inquiries.map((row) => [row.vendorId, row.count]));
  return rows.map((row) => ({ ...row, inquiries: counts.get(row.id) ?? 0 }));
}

export type AdminVendor = Awaited<ReturnType<typeof listAllVendors>>[number];

/** Returns the vendor when this call is the one that made it visible. */
export async function approveVendor(id: string, db: Db = getDb()) {
  const now = new Date();
  const [row] = await db
    .update(vendors)
    .set({ status: "approved", approvedAt: now, updatedAt: now })
    .where(and(eq(vendors.id, id), sql`${vendors.status} <> 'approved'`))
    .returning();
  return row ?? null;
}

export async function hideVendor(id: string, db: Db = getDb()): Promise<void> {
  await db
    .update(vendors)
    .set({ status: "rejected", featured: false, updatedAt: new Date() })
    .where(eq(vendors.id, id));
}

/** Flips the paid spot. Only a listed vendor can have one. */
export async function toggleFeatured(id: string, db: Db = getDb()): Promise<void> {
  await db
    .update(vendors)
    .set({ featured: sql`not ${vendors.featured}`, updatedAt: new Date() })
    .where(and(eq(vendors.id, id), eq(vendors.status, "approved")));
}

export async function shopOverview(db: Db = getDb()) {
  const [[catalog], unsorted, gifts] = await Promise.all([
    db
      .select({ count: count(), syncedAt: max(products.syncedAt) })
      .from(products)
      .where(eq(products.active, true)),
    db
      .select({ id: products.id, title: products.title })
      .from(products)
      .where(and(eq(products.active, true), sql`${products.sponsorshipKeys} = '[]'::jsonb`))
      .orderBy(products.title)
      .limit(50),
    db
      .select({
        id: registryClaims.id,
        item: registryItems.title,
        kind: registryItems.kind,
        status: registryClaims.status,
        amountCents: registryClaims.amountCents,
        orderName: registryClaims.shopifyOrderName,
        isDuplicate: registryClaims.isDuplicate,
        quantity: registryClaims.quantity,
        paidUnits: registryClaims.paidUnits,
        updatedAt: registryClaims.updatedAt,
      })
      .from(registryClaims)
      .innerJoin(registryItems, eq(registryItems.id, registryClaims.itemId))
      .orderBy(desc(registryClaims.updatedAt))
      .limit(50),
  ]);
  return { catalog, unsorted, gifts };
}

export async function overview(db: Db = getDb()) {
  const total = async (query: Promise<{ count: number }[]>) => (await query)[0].count;
  const [events, subscriberCount, waitingVendors, sentInquiries, [paid]] =
    await Promise.all([
      total(db.select({ count: count() }).from(parties)),
      total(
        db.select({ count: count() }).from(subscribers).where(eq(subscribers.consent, true)),
      ),
      total(
        db.select({ count: count() }).from(vendors).where(eq(vendors.status, "pending")),
      ),
      total(
        db
          .select({ count: count() })
          .from(vendorInquiries)
          .where(isNotNull(vendorInquiries.sentAt)),
      ),
      db
        .select({ count: count(), cents: sum(registryClaims.amountCents) })
        .from(registryClaims)
        .where(
          and(
            eq(registryClaims.status, "purchased"),
            isNotNull(registryClaims.paidUnits),
          ),
        ),
    ]);
  return {
    events,
    subscribers: subscriberCount,
    waitingVendors,
    sentInquiries,
    gifts: paid.count,
    giftCents: Number(paid.cents ?? 0),
  };
}
