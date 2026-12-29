"use client";

import { useState, useSyncExternalStore } from "react";

import { button, field, Field } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { milestoneLabel, parseCalendarDate, subtractMonths } from "@/lib/checklists/dates";
import { timelineCalendar, type TimelineStage } from "@/lib/planning/timeline";

import { EventTypeChoice, PrintButton, SaveTool, type EventType } from "./save-tool";

const subscribe = () => () => {};
const today = () => new Date().toISOString().slice(0, 10);

export function PlanningTimeline({
  stages,
}: {
  stages: Record<EventType, TimelineStage[]>;
}) {
  const t = useMessages("tools");
  const common = useMessages("common");
  const locale = useLocale();
  const [type, setType] = useState<EventType>("quinceanera");
  const [input, setInput] = useState("");
  // The page is cached, so the server's date could be old. Only the browser's counts.
  const now = useSyncExternalStore(subscribe, today, () => "");

  const date = parseCalendarDate(input) ? input : null;

  function download() {
    if (!date) return;
    const file = new Blob(
      [timelineCalendar({ eventTitle: common[type], eventDate: date, stages: stages[type] })],
      { type: "text/calendar;charset=utf-8" },
    );
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "casa-paris.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-6">
        <EventTypeChoice value={type} onChange={setType} />
        <div className="w-56">
          <Field id="date" label={t.timelineDate}>
            <input
              id="date"
              type="date"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className={field}
            />
          </Field>
        </div>
        {date ? (
          <div className="no-print flex flex-wrap gap-3">
            <button type="button" onClick={download} className={button.primary}>
              {t.timelineCalendar}
            </button>
            <PrintButton />
          </div>
        ) : null}
      </div>

      <ol className="mt-12 flex flex-col gap-10">
        {stages[type].map((stage) => {
          const due = date ? subtractMonths(date, stage.monthsBefore) : null;
          return (
            <li key={stage.monthsBefore} className="grid gap-4 sm:grid-cols-[14rem_1fr]">
              <div>
                <h2 className="text-2xl">{milestoneLabel(stage.monthsBefore, locale)}</h2>
                {due ? (
                  <p className="font-semibold text-brand-accent">
                    {fmt(t.timelineBy, { date: formatDate(due, locale) ?? "" })}
                  </p>
                ) : null}
                {due && now && due < now ? (
                  <p className="text-sm text-brand-text-light">{t.timelinePast}</p>
                ) : null}
              </div>
              <ul className="divide-y divide-brand-border border-y border-brand-border">
                {stage.tasks.map((task) => (
                  <li key={task.title} className="py-3">
                    <p className="font-semibold">{task.title}</p>
                    {task.description ? (
                      <p className="text-brand-text-light">{task.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="mt-12">
        <SaveTool
          body={t.timelineSaveBody}
          draft={() => ({ tool: "planning-timeline", eventType: type, eventDate: date })}
        />
      </div>
    </div>
  );
}
