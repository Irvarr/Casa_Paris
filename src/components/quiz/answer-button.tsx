"use client";

interface AnswerButtonProps {
  text: string;
  selected: boolean;
  onSelect: () => void;
}

export function AnswerButton({ text, selected, onSelect }: AnswerButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={[
        // 52px min height keeps this a comfortable tap target on mobile.
        "w-full min-h-[52px] rounded-brand border px-5 py-3 text-left transition-all",
        selected
          ? "border-brand-primary bg-brand-secondary text-brand-accent scale-[1.015]"
          : "border-brand-border bg-brand-bg hover:border-brand-primary hover:bg-brand-surface",
      ].join(" ")}
    >
      {text}
    </button>
  );
}
