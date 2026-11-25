"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { ActionState } from "@/lib/actions";

type Done = NonNullable<ActionState> & { id?: number };

/** useActionState with an onSubmit that keeps entered values when validation fails
    (a React 19 form action resets the form), plus ok / fail callbacks. */
export function useFormSubmit<S extends NonNullable<ActionState> = Done>(action: (s: S | undefined, fd: FormData) => Promise<S | undefined>, onOk: (s: S) => void, onFail?: (s: S) => void) {
  const [state, formAction, pending] = useActionState<S | undefined, FormData>(action, undefined);
  const done = useRef(state);
  useEffect(() => {
    if (state === done.current) return;
    done.current = state;
    if (state?.ok) onOk(state);
    else if (state) {
      if (state.error) toast.error(state.error);
      onFail?.(state);
    }
  }, [state, onOk, onFail]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    /* include the clicked submit button (name/value), e.g. Save as Draft vs Create */
    const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => formAction(fd));
  };
  return { errors: state?.ok ? undefined : state?.fieldErrors, onSubmit, pending };
}
