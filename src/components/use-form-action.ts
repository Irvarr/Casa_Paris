"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * `useActionState` for longer forms. React clears a form after its action runs,
 * even when the answer is an error, which would throw away what someone typed.
 * Submitting by hand keeps it; `action` still works before JavaScript loads.
 */
export function useFormAction<State extends object>(
  serverAction: (prev: Awaited<State>, data: FormData) => Promise<State>,
) {
  const [state, dispatch, pending] = useActionState<State, FormData>(
    serverAction,
    {} as Awaited<State>,
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(data));
  }

  return { state, pending, form: { action: dispatch, onSubmit } };
}
