"use client";

import { startTransition, useActionState, useId, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/types";

export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

/** A form for a server action. It keeps what was typed when the server refuses. */
export function ActionForm({
  action,
  children,
  className,
  locked = false,
}: {
  action: FormAction;
  children: ReactNode | ((state: FormState) => ReactNode);
  className?: string;
  locked?: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      action={submit}
      onSubmit={(event) => {
        // React empties a form after its action. Submitting it by hand keeps the fields.
        event.preventDefault();
        const form = new FormData(
          event.currentTarget,
          (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null,
        );
        startTransition(() => submit(form));
      }}
    >
      <fieldset disabled={locked || pending} className="contents">
        {typeof children === "function" ? children(state) : children}
      </fieldset>
      <Message state={state} />
    </form>
  );
}

export function Message({ state }: { state: FormState }) {
  return (
    <div role="status" className="text-sm font-medium empty:hidden">
      {state.error && <p className="text-danger">{state.error}</p>}
      {state.done && <p className="text-good">{state.done}</p>}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  ...input
}: Omit<ComponentProps<"input">, "children"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
  /** Another control in place of the input, given its ID and description. */
  children?: (props: {
    id: string;
    className: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
  }) => ReactNode;
}) {
  const id = useId();
  const described = error || hint ? `${id}-note` : undefined;
  const props = {
    id,
    className: "field",
    "aria-describedby": described,
    "aria-invalid": error ? (true as const) : undefined,
  };
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children ? children(props) : <input {...input} {...props} />}
      {described && (
        <p id={described} className={`text-sm ${error ? "text-danger" : "text-muted"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Submit({
  children,
  busy = "Working…",
  className = "btn btn-primary",
  ...button
}: ComponentProps<"button"> & { busy?: string }) {
  const { pending } = useFormStatus();
  return (
    <button {...button} type="submit" className={className}>
      {pending ? busy : children}
    </button>
  );
}
