import { button } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt, plural } from "@/i18n/define";

interface StartScreenProps {
  title: string;
  subtitle: string | null;
  coverImageUrl: string | null;
  questionCount: number;
  onStart: () => void;
}

export function StartScreen({
  title,
  subtitle,
  coverImageUrl,
  questionCount,
  onStart,
}: StartScreenProps) {
  const t = useMessages("quiz");
  const locale = useLocale();
  return (
    <div className="mx-auto flex min-h-[75dvh] max-w-2xl flex-col justify-center px-6 py-16 text-center">
      {coverImageUrl ? (
        /* Quiz art is author-supplied from arbitrary hosts; next/image would
           need every one allow-listed in next.config. */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={coverImageUrl}
          alt=""
          className="mb-10 aspect-[4/3] w-full rounded-brand object-cover"
        />
      ) : null}

      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      {subtitle ? (
        <p className="mt-4 text-lg text-brand-text-light">{subtitle}</p>
      ) : null}

      <p className="mt-6 text-sm text-brand-text-light">
        {plural(locale, t.questions, questionCount)} ·{" "}
        {fmt(t.minutes, { count: Math.max(1, Math.round(questionCount * 0.3)) })}
      </p>

      <div className="mt-10">
        <button
          type="button"
          onClick={onStart}
          className={button.accent}
        >
          {t.start}
        </button>
      </div>
    </div>
  );
}
