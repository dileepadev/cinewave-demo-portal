"use client";

import { ActionForm, Field, Submit, type FormAction } from "./Form";

export function SignUpFields({ action, next }: { action: FormAction; next: string }) {
  return (
    <ActionForm action={action} className="mt-6 grid gap-5">
      {({ fields }) => (
        <>
          <input type="hidden" name="next" value={next} />
          <Field
            label="Name"
            name="name"
            autoComplete="name"
            maxLength={80}
            required
            error={fields?.name}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            required
            error={fields?.email}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={10}
            maxLength={128}
            required
            hint="At least 10 characters. Passwords known from data leaks are refused."
            error={fields?.password}
          />
          <Submit busy="Creating your account…">Create account</Submit>
        </>
      )}
    </ActionForm>
  );
}
