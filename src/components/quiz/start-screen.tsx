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
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16 text-center">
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

      <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
      {subtitle ? (
        <p className="mt-4 text-lg text-brand-text-light">{subtitle}</p>
      ) : null}

      <p className="mt-6 text-sm text-brand-text-light">
        {questionCount} {questionCount === 1 ? "question" : "questions"} · about{" "}
        {Math.max(1, Math.round(questionCount * 0.3))} min
      </p>

      <div className="mt-10">
        <button
          type="button"
          onClick={onStart}
          className="rounded-brand bg-brand-primary px-8 py-3 text-white transition-colors hover:bg-brand-accent"
        >
          Start the quiz
        </button>
      </div>
    </div>
  );
}
