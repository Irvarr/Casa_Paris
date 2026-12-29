"use client";

import { useState } from "react";

import { CopyButton, WhatsAppLink } from "@/components/share";
import { button, field } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";

import { EventTypeChoice, PrintButton, SaveTool, type EventType } from "./save-tool";

export interface SponsorshipChoice {
  key: string;
  label: string;
  about: string;
}

interface Extra {
  id: number;
  title: string;
  name: string;
}

export function PadrinoListBuilder({
  choices,
}: {
  choices: Record<EventType, SponsorshipChoice[]>;
}) {
  const t = useMessages("tools");
  const [type, setType] = useState<EventType>("quinceanera");
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [names, setNames] = useState<Record<string, string>>({});
  const [extras, setExtras] = useState<Extra[]>([]);
  const [newTitle, setNewTitle] = useState("");

  const list = [
    ...choices[type]
      .filter((choice) => picked[choice.key])
      .map((choice) => ({
        key: choice.key as string | null,
        title: choice.label,
        name: names[choice.key]?.trim() ?? "",
      })),
    ...extras.map((extra) => ({ key: null, title: extra.title, name: extra.name.trim() })),
  ];

  const asText = [
    t.padrinoShareIntro[type],
    "",
    ...list.map((row) => `• ${row.title}: ${row.name || t.padrinoOpen}`),
  ].join("\n");

  function addExtra(event: React.FormEvent) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setExtras((current) => [...current, { id: Date.now(), title, name: "" }]);
    setNewTitle("");
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
      <div className="no-print">
        <EventTypeChoice value={type} onChange={setType} />
        <ul className="mt-6 divide-y divide-brand-border border-y border-brand-border">
          {choices[type].map((choice) => {
            const on = picked[choice.key] ?? false;
            return (
              <li key={choice.key} className="py-1">
                <label className="flex cursor-pointer gap-4 rounded-brand py-3">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={(event) =>
                      setPicked((current) => ({
                        ...current,
                        [choice.key]: event.target.checked,
                      }))
                    }
                    className="mt-1 size-5 shrink-0 accent-brand-primary"
                  />
                  <span>
                    <span className="block text-lg font-semibold">{choice.label}</span>
                    <span className="block text-brand-text-light">{choice.about}</span>
                  </span>
                </label>
                {on ? (
                  <div className="pb-3 pl-9">
                    <input
                      aria-label={fmt(t.padrinoWhoFor, { item: choice.label })}
                      value={names[choice.key] ?? ""}
                      maxLength={120}
                      onChange={(event) =>
                        setNames((current) => ({
                          ...current,
                          [choice.key]: event.target.value,
                        }))
                      }
                      placeholder={t.padrinoWho}
                      className={field}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>

        <form onSubmit={addExtra} className="mt-6 flex flex-wrap items-end gap-3">
          <div className="min-w-56 grow">
            <label htmlFor="extra" className="text-sm font-semibold">
              {t.padrinoAdd}
            </label>
            <input
              id="extra"
              value={newTitle}
              maxLength={140}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder={t.padrinoAddPlaceholder}
              className={`${field} mt-1.5`}
            />
          </div>
          <button type="submit" className={button.secondary}>
            {t.padrinoAddButton}
          </button>
        </form>
      </div>

      <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
        <section className="rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.padrinoYourList}</h2>
          {list.length === 0 ? (
            <p className="mt-3 text-brand-text-light">{t.padrinoEmpty}</p>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-brand-border">
                {list.map((row, index) => (
                  <li
                    key={`${row.key ?? "extra"}-${index}`}
                    className="flex justify-between gap-4 py-2.5"
                  >
                    <span className="font-semibold">{row.title}</span>
                    <span className="text-right text-brand-text-light">
                      {row.name || t.padrinoOpen}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="no-print mt-5 flex flex-wrap gap-3">
                <WhatsAppLink text={asText} />
                <CopyButton value={asText} label={t.copyList} prominent />
                <PrintButton />
              </div>
            </>
          )}
        </section>
        {list.length > 0 ? (
          <SaveTool
            body={t.padrinoSaveBody}
            draft={() => ({ tool: "padrino-list", eventType: type, sponsors: list })}
          />
        ) : null}
      </aside>
    </div>
  );
}
