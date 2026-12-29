import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { setContentLiveAction } from "@/lib/admin/actions";
import { listAllArticles, listAllQuizzes, type ContentRow } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";

const stateLabel = {
  draft: "Draft",
  live: "Live",
  changed: "Live, new draft waiting",
} as const;

function ContentTable({
  title,
  kind,
  rows,
  base,
}: {
  title: string;
  kind: "article" | "quiz";
  rows: ContentRow[];
  base: string;
}) {
  const waiting = rows.filter((row) => row.state !== "live");
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl">{title}</h2>
        {waiting.length > 1 ? (
          <form action={setContentLiveAction}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="live" value="1" />
            {waiting.map((row) => (
              <input key={row.id} type="hidden" name="id" value={row.id} />
            ))}
            <button type="submit" className={button.primary}>
              Publish all {waiting.length}
            </button>
          </form>
        ) : null}
      </div>
      <ul className="mt-4 border-t border-brand-border">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-brand-border py-3"
          >
            <div className="min-w-0 basis-96 grow">
              <Link
                href={`/admin/content/${kind === "article" ? "articles" : "quizzes"}/${row.id}`}
                className="font-semibold underline-offset-4 hover:underline"
              >
                {row.title}
              </Link>
              <p className="text-sm text-brand-text-light">
                {row.locale === "es" ? "Spanish" : "English"} · {stateLabel[row.state]}
              </p>
            </div>
            <div className="flex items-center">
              {row.state !== "draft" ? (
                <a
                  href={localePath(row.locale, `${base}/${row.slug}`)}
                  className={button.quiet}
                >
                  View
                </a>
              ) : null}
              <form action={setContentLiveAction}>
                <input type="hidden" name="kind" value={kind} />
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="live" value={row.state === "live" ? "0" : "1"} />
                <button type="submit" className={button.quiet} aria-label={`${row.state === "live" ? "Unpublish" : "Publish"} ${row.title}`}>
                  {row.state === "live" ? "Unpublish" : "Publish"}
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function ContentPage() {
  await requireAdmin();
  const [articles, quizzes] = await Promise.all([listAllArticles(), listAllQuizzes()]);
  return (
    <>
      <h1 className="text-4xl">Content</h1>
      <p className="mt-3 max-w-2xl text-brand-text-light">
        Open a title to read it first. Publish the English and Spanish versions together so
        each page can point to the other.
      </p>
      <ContentTable title="Guides" kind="article" rows={articles} base="/guides" />
      <ContentTable title="Quizzes" kind="quiz" rows={quizzes} base="/quizzes" />
    </>
  );
}
