"use client";

import { useActionState, useEffect, useId, useRef, type ReactNode } from "react";
import { Message, Submit, type FormAction } from "./Form";

/** A button that asks before it does something that can't be undone. */
export function ConfirmDialog({
  action,
  values,
  trigger,
  title,
  children,
  confirm,
  className = "btn btn-quiet",
  disabled,
}: {
  action: FormAction;
  values?: Record<string, string>;
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  confirm: string;
  className?: string;
  disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, submit] = useActionState(action, {});
  const id = useId();

  useEffect(() => {
    if (state.done) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] panel p-6 text-ink"
      >
        <h2 id={id} className="text-lg">
          {title}
        </h2>
        <div className="mt-2 text-sm text-muted">{children}</div>
        <form action={submit} className="mt-6 grid gap-3">
          {Object.entries(values ?? {}).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Message state={state} />
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
              Go back
            </button>
            <Submit className="btn btn-danger">{confirm}</Submit>
          </div>
        </form>
      </dialog>
    </>
  );
}
