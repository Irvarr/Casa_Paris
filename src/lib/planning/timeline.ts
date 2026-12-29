import type { Locale } from "@/i18n/config";
import { subtractMonths } from "@/lib/checklists/dates";

import { checklistTemplateData, taskSpanish } from "./tasks";

export interface TimelineStage {
  monthsBefore: number;
  tasks: { title: string; description: string | null }[];
}

/** The default checklist grouped by how long before the event it's due. */
export function timelineStages(
  eventType: "quinceanera" | "wedding",
  locale: Locale,
): TimelineStage[] {
  const say = (text: string) => (locale === "es" ? (taskSpanish[text] ?? text) : text);
  const stages = new Map<number, TimelineStage>();
  const template = checklistTemplateData.find((row) => row.eventType === eventType);
  for (const task of template?.tasks ?? []) {
    const stage = stages.get(task.monthsBefore) ?? {
      monthsBefore: task.monthsBefore,
      tasks: [],
    };
    stage.tasks.push({
      title: say(task.title),
      description: task.description ? say(task.description) : null,
    });
    stages.set(task.monthsBefore, stage);
  }
  return [...stages.values()].sort((a, b) => b.monthsBefore - a.monthsBefore);
}

/** RFC 5545 text: escaped, and folded so no line passes 75 bytes. */
function icsLine(line: string): string {
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    if (bytes + size > 74) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  return [...parts, current].join("\r\n ");
}

const escapeIcs = (text: string) =>
  text.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

export function timelineCalendar(input: {
  eventTitle: string;
  eventDate: string;
  stages: TimelineStage[];
  now?: Date;
}): string {
  const stamp = (input.now ?? new Date()).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = (iso: string) => iso.replaceAll("-", "");
  const event = (id: string, date: string, title: string, description?: string | null) => [
    "BEGIN:VEVENT",
    `UID:${id}-${day(input.eventDate)}@casaparis`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(date)}`,
    `SUMMARY:${escapeIcs(title)}`,
    ...(description ? [`DESCRIPTION:${escapeIcs(description)}`] : []),
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Casa Paris//Planning timeline//EN",
    ...input.stages.flatMap((stage) =>
      stage.tasks.flatMap((task, index) =>
        event(
          `task-${stage.monthsBefore}-${index}`,
          subtractMonths(input.eventDate, stage.monthsBefore) ?? input.eventDate,
          task.title,
          task.description,
        ),
      ),
    ),
    ...event("event", input.eventDate, input.eventTitle),
    "END:VCALENDAR",
  ]
    .map(icsLine)
    .join("\r\n");
}
