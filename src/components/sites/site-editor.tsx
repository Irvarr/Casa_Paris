"use client";

import { useState } from "react";

import { button, field, Field, FormError, FormSuccess, label } from "@/components/ui";
import { useFormAction } from "@/components/use-form-action";
import { useMessages } from "@/i18n/client";
import type { ActionState } from "@/lib/parties/actions";
import { saveSiteAction } from "@/lib/sites/actions";
import type { SiteContent } from "@/lib/sites/schema";
import type { SiteTheme } from "@/lib/sites/themes";

interface SiteEditorProps {
  partyId: string;
  slug: string;
  passcode: string;
  theme: string;
  themes: SiteTheme[];
  content: SiteContent;
}

const panel = "rounded-card border border-brand-border p-6";
const row = "flex flex-col gap-4 border-t border-brand-border pt-5 first:border-0 first:pt-0";

export function SiteEditor(props: SiteEditorProps) {
  const t = useMessages("site");
  const common = useMessages("common");
  const [content, setContent] = useState(props.content);
  const [dirty, setDirty] = useState(false);
  const { state, pending, form } = useFormAction<ActionState>(async (previous, formData) => {
    const next = await saveSiteAction(previous, formData);
    if (next.ok) setDirty(false);
    return next;
  });

  function edit(change: Partial<SiteContent>) {
    setContent((current) => ({ ...current, ...change }));
    setDirty(true);
  }

  function editRow<K extends "schedule" | "faq">(
    list: K,
    index: number,
    change: Partial<SiteContent[K][number]>,
  ) {
    edit({
      [list]: content[list].map((entry, i) =>
        i === index ? { ...entry, ...change } : entry,
      ),
    } as Partial<SiteContent>);
  }

  function removeRow(list: "schedule" | "faq", index: number) {
    edit({ [list]: content[list].filter((_, i) => i !== index) });
  }

  return (
    <form
      {...form}
      onChange={() => setDirty(true)}
      className="flex flex-col gap-6"
    >
      <input type="hidden" name="partyId" value={props.partyId} />
      <input type="hidden" name="content" value={JSON.stringify(content)} />

      <section className={panel}>
        <h2 className="text-2xl">{t.lookTitle}</h2>
        <fieldset className="mt-5">
          <legend className={label}>{t.theme}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {props.themes.map((theme) => (
              <label
                key={theme.key}
                className="flex cursor-pointer items-center gap-3 rounded-brand border border-brand-border p-3 has-checked:border-brand-primary has-checked:bg-brand-secondary"
              >
                <input
                  type="radio"
                  name="theme"
                  value={theme.key}
                  defaultChecked={theme.key === props.theme}
                  className="sr-only peer"
                />
                <span
                  aria-hidden
                  className="size-9 shrink-0 rounded-full border-4 peer-focus-visible:outline-3 peer-focus-visible:outline-brand-marigold"
                  style={{ background: theme.hero, borderColor: theme.spark }}
                />
                <span className="text-sm">
                  {t.themes[theme.key as keyof typeof t.themes]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field id="slug" label={t.address} hint={t.addressHint}>
            <div className="flex items-center rounded-brand border border-brand-border bg-brand-bg focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/20">
              <span className="pl-4 text-brand-text-light">/e/</span>
              <input
                id="slug"
                name="slug"
                required
                minLength={4}
                maxLength={80}
                defaultValue={props.slug}
                className="min-h-12 w-full bg-transparent pr-4 outline-none"
              />
            </div>
          </Field>
          <Field id="passcode" label={t.passcode} hint={t.passcodeHint}>
            <input
              id="passcode"
              name="passcode"
              maxLength={40}
              autoComplete="off"
              autoCapitalize="none"
              defaultValue={props.passcode}
              className={field}
            />
          </Field>
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.welcomeTitle}</h2>
        <div className="mt-5 flex flex-col gap-5">
          <Field id="welcome" label={t.welcome}>
            <input
              id="welcome"
              maxLength={300}
              value={content.welcome}
              onChange={(e) => edit({ welcome: e.target.value })}
              placeholder={t.welcomePlaceholder}
              className={field}
            />
          </Field>
          <Field id="story" label={t.story}>
            <textarea
              id="story"
              rows={5}
              maxLength={3000}
              value={content.story}
              onChange={(e) => edit({ story: e.target.value })}
              className={field}
            />
          </Field>
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.scheduleTitle}</h2>
        <div className="mt-5 flex flex-col gap-5">
          {content.schedule.map((moment, index) => (
            <div key={index} className={row}>
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <Field id={`moment-${index}`} label={t.moment}>
                  <input
                    id={`moment-${index}`}
                    maxLength={120}
                    value={moment.title}
                    onChange={(e) => editRow("schedule", index, { title: e.target.value })}
                    className={field}
                  />
                </Field>
                <Field id={`time-${index}`} label={t.time}>
                  <input
                    id={`time-${index}`}
                    type="time"
                    value={moment.time}
                    onChange={(e) => editRow("schedule", index, { time: e.target.value })}
                    className={field}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={`place-${index}`} label={t.place}>
                  <input
                    id={`place-${index}`}
                    maxLength={160}
                    value={moment.place}
                    onChange={(e) => editRow("schedule", index, { place: e.target.value })}
                    className={field}
                  />
                </Field>
                <Field id={`address-${index}`} label={t.address2} hint={t.addressMapHint}>
                  <input
                    id={`address-${index}`}
                    maxLength={240}
                    value={moment.address}
                    onChange={(e) => editRow("schedule", index, { address: e.target.value })}
                    className={field}
                  />
                </Field>
              </div>
              <Field id={`notes-${index}`} label={t.notes}>
                <input
                  id={`notes-${index}`}
                  maxLength={400}
                  value={moment.notes}
                  onChange={(e) => editRow("schedule", index, { notes: e.target.value })}
                  className={field}
                />
              </Field>
              <div>
                <button
                  type="button"
                  onClick={() => removeRow("schedule", index)}
                  className={`${button.quiet} -ml-3`}
                >
                  {t.remove}
                </button>
              </div>
            </div>
          ))}
          {content.schedule.length < 12 ? (
            <div>
              <button
                type="button"
                onClick={() =>
                  edit({
                    schedule: [
                      ...content.schedule,
                      { title: "", time: "", place: "", address: "", notes: "" },
                    ],
                  })
                }
                className={button.secondary}
              >
                {t.addMoment}
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">
          <label htmlFor="dressCode">{t.dressTitle}</label>
        </h2>
        <textarea
          id="dressCode"
          rows={2}
          maxLength={500}
          value={content.dressCode}
          onChange={(e) => edit({ dressCode: e.target.value })}
          placeholder={t.dressPlaceholder}
          className={`${field} mt-4`}
        />
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.faqTitle}</h2>
        <div className="mt-5 flex flex-col gap-5">
          {content.faq.map((entry, index) => (
            <div key={index} className={row}>
              <Field id={`question-${index}`} label={t.question}>
                <input
                  id={`question-${index}`}
                  maxLength={200}
                  value={entry.question}
                  onChange={(e) => editRow("faq", index, { question: e.target.value })}
                  className={field}
                />
              </Field>
              <Field id={`answer-${index}`} label={t.answer}>
                <textarea
                  id={`answer-${index}`}
                  rows={2}
                  maxLength={800}
                  value={entry.answer}
                  onChange={(e) => editRow("faq", index, { answer: e.target.value })}
                  className={field}
                />
              </Field>
              <div>
                <button
                  type="button"
                  onClick={() => removeRow("faq", index)}
                  className={`${button.quiet} -ml-3`}
                >
                  {t.remove}
                </button>
              </div>
            </div>
          ))}
          {content.faq.length < 15 ? (
            <div>
              <button
                type="button"
                onClick={() =>
                  edit({ faq: [...content.faq, { question: "", answer: "" }] })
                }
                className={button.secondary}
              >
                {t.addQuestion}
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.showTitle}</h2>
        <div className="mt-4 flex flex-col gap-3">
          {(
            [
              ["showCountdown", t.showCountdown, null],
              ["showRegistry", t.showRegistry, null],
              ["showCourt", t.showCourt, t.showCourtHint],
            ] as const
          ).map(([key, text, hint]) => (
            <label key={key} className="flex cursor-pointer items-start gap-3 py-1">
              <input
                type="checkbox"
                checked={content[key]}
                onChange={(e) => edit({ [key]: e.target.checked })}
                className="mt-0.5 size-5 shrink-0 accent-brand-primary"
              />
              <span>
                {text}
                {hint ? (
                  <span className="block text-sm text-brand-text-light">{hint}</span>
                ) : null}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-4 border-t border-brand-border bg-brand-bg px-6 py-4">
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : common.save}
        </button>
        <FormError>{state.error}</FormError>
        {dirty ? (
          <p className="text-sm text-brand-text-light">{t.unsaved}</p>
        ) : state.ok ? (
          <FormSuccess>{common.saved}</FormSuccess>
        ) : null}
      </div>
    </form>
  );
}
