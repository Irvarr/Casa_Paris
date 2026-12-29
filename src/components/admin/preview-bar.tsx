import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { setContentLiveAction } from "@/lib/admin/actions";

export function PreviewBar({ id, kind }: { id: string; kind: "article" | "quiz" }) {
  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-card bg-brand-secondary p-4">
      <p>This is the latest draft. Only you can see this page.</p>
      <div className="flex items-center gap-2">
        <Link href="/admin/content" className={button.quiet}>
          Back
        </Link>
        <form action={setContentLiveAction}>
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="live" value="1" />
          <button type="submit" className={button.primary}>
            Publish this version
          </button>
        </form>
      </div>
    </div>
  );
}
