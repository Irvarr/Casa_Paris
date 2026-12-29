"use client";

import { useActionState, useState } from "react";

import { button, EmptyState, field, Field, FormError } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import {
  addTaskAction,
  removeTaskAction,
  reorderTaskAction,
  toggleTaskAction,
  updateTaskAction,
} from "@/lib/checklists/actions";
import { formatCalendarDate, milestoneLabel } from "@/lib/checklists/dates";
import type { ChecklistTask } from "@/lib/checklists/queries";
import type { ActionState } from "@/lib/parties/actions";

interface ChecklistProps {
  partyId: string;
  tasks: ChecklistTask[];
  assignees: { id: string; fullName: string }[];
  todayIso: string;
}

export function Checklist({
  partyId,
  tasks,
  assignees,
  todayIso,
}: ChecklistProps) {
  const t = useMessages("checklist");
  const common = useMessages("common");
  const locale = useLocale();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [hideComplete, setHideComplete] = useState(false);

  // Group by milestone, preserving the ordering the owner arranged.
  const groups = new Map<string, ChecklistTask[]>();
  for (const task of tasks) {
    if (hideComplete && task.isComplete) continue;
    const label = milestoneLabel(task.monthsBefore, locale);
    groups.set(label, [...(groups.get(label) ?? []), task]);
  }

  return (
    <div className="flex flex-col gap-10">
      <label className="flex items-center gap-2 text-sm text-brand-text-light">
        <input
          type="checkbox"
          checked={hideComplete}
          onChange={(event) => setHideComplete(event.target.checked)}
          className="size-5 accent-brand-primary"
        />
        {t.hideCompleted}
      </label>

      {tasks.length === 0 ? (
        <EmptyState>{t.empty}</EmptyState>
      ) : (
        [...groups.entries()].map(([label, groupTasks]) => (
          <section key={label}>
            <h2 className="text-2xl">{label}</h2>
            <ul className="mt-3 divide-y divide-brand-border rounded-card border border-brand-border">
              {groupTasks.map((task) => (
                <li key={task.id} className="p-4">
                  {editingId === task.id ? (
                    <div>
                      <EditTaskForm
                        partyId={partyId}
                        task={task}
                        assignees={assignees}
                      />
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className={`${button.quiet} mt-3`}
                      >
                        {common.done}
                      </button>
                    </div>
                  ) : (
                    <TaskRow
                      partyId={partyId}
                      task={task}
                      todayIso={todayIso}
                      index={tasks.indexOf(task)}
                      total={tasks.length}
                      onEdit={() => setEditingId(task.id)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <section className="rounded-card border border-brand-border p-6">
        <h2 className="text-2xl">{t.addTitle}</h2>
        <div className="mt-6">
          <AddTaskForm partyId={partyId} assignees={assignees} />
        </div>
      </section>
    </div>
  );
}

function TaskRow({
  partyId,
  task,
  todayIso,
  index,
  total,
  onEdit,
}: {
  partyId: string;
  task: ChecklistTask;
  todayIso: string;
  index: number;
  total: number;
  onEdit: () => void;
}) {
  const t = useMessages("checklist");
  const common = useMessages("common");
  const locale = useLocale();
  const overdue =
    !task.isComplete && task.dueDate !== null && task.dueDate < todayIso;
  const due = formatCalendarDate(task.dueDate, locale);

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <form action={toggleTaskAction} className="pt-1">
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="taskId" value={task.id} />
          <input
            type="hidden"
            name="complete"
            value={String(!task.isComplete)}
          />
          <button
            type="submit"
            aria-label={
              fmt(task.isComplete ? t.markNotDone : t.markDone, {
                name: task.title,
              })
            }
            className={`flex size-7 cursor-pointer items-center justify-center rounded-full border text-sm transition-colors ${
              task.isComplete
                ? "border-brand-success bg-brand-success text-white"
                : "border-brand-border hover:border-brand-primary"
            }`}
          >
            {task.isComplete ? "✓" : ""}
          </button>
        </form>

        <div className="min-w-0">
          <p
            className={
              task.isComplete ? "text-brand-text-light line-through" : ""
            }
          >
            {task.title}
          </p>
          {task.description ? (
            <p className="mt-1 text-sm text-brand-text-light">
              {task.description}
            </p>
          ) : null}

          <div className="mt-1 flex flex-wrap gap-x-3 text-sm">
            {due ? (
              <span className={overdue ? "text-brand-danger" : "text-brand-text-light"}>
                {fmt(overdue ? t.overdueOn : t.due, { date: due })}
              </span>
            ) : null}
            {task.assigneeName ? (
              <span className="text-brand-text-light">
                {task.assigneeName}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <form action={reorderTaskAction}>
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="direction" value="up" />
          <button
            type="submit"
            disabled={index === 0}
            aria-label={fmt(common.moveUp, { name: task.title })}
            className={`${button.quiet} disabled:opacity-25`}
          >
            ↑
          </button>
        </form>
        <form action={reorderTaskAction}>
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="direction" value="down" />
          <button
            type="submit"
            disabled={index === total - 1}
            aria-label={fmt(common.moveDown, { name: task.title })}
            className={`${button.quiet} disabled:opacity-25`}
          >
            ↓
          </button>
        </form>
        <button
          type="button"
          onClick={onEdit}
          className={button.quiet}
        >
          {common.edit}
        </button>
        <form action={removeTaskAction}>
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="taskId" value={task.id} />
          <button
            type="submit"
            className={`${button.quiet} hover:text-brand-danger`}
          >
            {common.remove}
          </button>
        </form>
      </div>
    </div>
  );
}

function AddTaskForm({
  partyId,
  assignees,
}: {
  partyId: string;
  assignees: { id: string; fullName: string }[];
}) {
  const t = useMessages("checklist");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addTaskAction,
    {},
  );

  return (
    <TaskFields
      key={state.at ?? 0}
      formAction={action}
      pending={pending}
      error={state.error}
      partyId={partyId}
      assignees={assignees}
      submitLabel={t.addSubmit}
    />
  );
}

function EditTaskForm({
  partyId,
  task,
  assignees,
}: {
  partyId: string;
  task: ChecklistTask;
  assignees: { id: string; fullName: string }[];
}) {
  const common = useMessages("common");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    updateTaskAction,
    {},
  );

  return (
    <TaskFields
      formAction={action}
      pending={pending}
      error={state.error}
      partyId={partyId}
      task={task}
      assignees={assignees}
      submitLabel={common.save}
    />
  );
}

function TaskFields({
  formAction,
  pending,
  error,
  partyId,
  task,
  assignees,
  submitLabel,
}: {
  formAction: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  partyId: string;
  task?: ChecklistTask;
  assignees: { id: string; fullName: string }[];
  submitLabel: string;
}) {
  const t = useMessages("checklist");
  const common = useMessages("common");
  const id = task?.id ?? "new";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      {task ? <input type="hidden" name="taskId" value={task.id} /> : null}

      <Field id={`title-${id}`} label={t.task}>
        <input
          id={`title-${id}`}
          name="title"
          required
          maxLength={200}
          defaultValue={task?.title}
          className={field}
        />
      </Field>

      <Field id={`desc-${id}`} label={t.notes}>
        <input
          id={`desc-${id}`}
          name="description"
          maxLength={1000}
          defaultValue={task?.description ?? ""}
          placeholder={common.optional}
          className={field}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`due-${id}`} label={t.dueDate}>
          <input
            id={`due-${id}`}
            name="dueDate"
            type="date"
            defaultValue={task?.dueDate ?? ""}
            className={field}
          />
        </Field>
        <Field id={`assignee-${id}`} label={t.assignTo}>
          <select
            id={`assignee-${id}`}
            name="assignedCourtMemberId"
            defaultValue={task?.assignedCourtMemberId ?? ""}
            className={field}
          >
            <option value="">{t.nobody}</option>
            {assignees.map((assignee) => (
              <option key={assignee.id} value={assignee.id}>
                {assignee.fullName}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <FormError>{error}</FormError>

      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : submitLabel}
        </button>
      </div>
    </form>
  );
}
