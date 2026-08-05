"use client";

import { useActionState, useState } from "react";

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

const field =
  "min-h-[52px] w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary";

export function Checklist({
  partyId,
  tasks,
  assignees,
  todayIso,
}: ChecklistProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [hideComplete, setHideComplete] = useState(false);

  // Group by milestone, preserving the ordering the owner arranged.
  const groups = new Map<string, ChecklistTask[]>();
  for (const task of tasks) {
    if (hideComplete && task.isComplete) continue;
    const label = milestoneLabel(task.monthsBefore);
    groups.set(label, [...(groups.get(label) ?? []), task]);
  }

  return (
    <div className="flex flex-col gap-10">
      <label className="flex items-center gap-2 text-sm text-brand-text-light">
        <input
          type="checkbox"
          checked={hideComplete}
          onChange={(event) => setHideComplete(event.target.checked)}
        />
        Hide completed
      </label>

      {tasks.length === 0 ? (
        <p className="rounded-brand border border-brand-border bg-brand-surface p-8 text-center text-brand-text-light">
          No tasks yet. Add your first one below.
        </p>
      ) : (
        [...groups.entries()].map(([label, groupTasks]) => (
          <section key={label}>
            <h2 className="text-sm uppercase tracking-widest text-brand-text-light">
              {label}
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {groupTasks.map((task) => (
                <li
                  key={task.id}
                  className="rounded-brand border border-brand-border bg-brand-surface p-4"
                >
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
                        className="mt-3 text-sm text-brand-text-light hover:text-brand-accent"
                      >
                        Done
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

      <section className="rounded-brand border border-brand-border p-6">
        <h2 className="text-xl">Add a task</h2>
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
  const overdue =
    !task.isComplete && task.dueDate !== null && task.dueDate < todayIso;
  const due = formatCalendarDate(task.dueDate);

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
              task.isComplete
                ? `Mark ${task.title} as not done`
                : `Mark ${task.title} as done`
            }
            className={`flex h-6 w-6 items-center justify-center rounded-full border text-sm transition-colors ${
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
                {overdue ? `Overdue · ${due}` : `Due ${due}`}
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
            aria-label={`Move ${task.title} up`}
            className="px-2 py-2 text-brand-text-light hover:text-brand-accent disabled:opacity-25"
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
            aria-label={`Move ${task.title} down`}
            className="px-2 py-2 text-brand-text-light hover:text-brand-accent disabled:opacity-25"
          >
            ↓
          </button>
        </form>
        <button
          type="button"
          onClick={onEdit}
          className="px-3 py-2 text-sm text-brand-accent"
        >
          Edit
        </button>
        <form action={removeTaskAction}>
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="taskId" value={task.id} />
          <button
            type="submit"
            className="px-3 py-2 text-sm text-brand-text-light hover:text-brand-danger"
          >
            Remove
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
      submitLabel="Add task"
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
      submitLabel="Save"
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
  const id = task?.id ?? "new";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      {task ? <input type="hidden" name="taskId" value={task.id} /> : null}

      <div>
        <label htmlFor={`title-${id}`} className="text-sm text-brand-text-light">
          Task
        </label>
        <input
          id={`title-${id}`}
          name="title"
          required
          maxLength={200}
          defaultValue={task?.title}
          className={`${field} mt-2`}
        />
      </div>

      <div>
        <label htmlFor={`desc-${id}`} className="text-sm text-brand-text-light">
          Notes
        </label>
        <input
          id={`desc-${id}`}
          name="description"
          maxLength={1000}
          defaultValue={task?.description ?? ""}
          placeholder="Optional"
          className={`${field} mt-2`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`due-${id}`} className="text-sm text-brand-text-light">
            Due date
          </label>
          <input
            id={`due-${id}`}
            name="dueDate"
            type="date"
            defaultValue={task?.dueDate ?? ""}
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label
            htmlFor={`assignee-${id}`}
            className="text-sm text-brand-text-light"
          >
            Assign to
          </label>
          <select
            id={`assignee-${id}`}
            name="assignedCourtMemberId"
            defaultValue={task?.assignedCourtMemberId ?? ""}
            className={`${field} mt-2`}
          >
            <option value="">Nobody yet</option>
            {assignees.map((assignee) => (
              <option key={assignee.id} value={assignee.id}>
                {assignee.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {error}
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
