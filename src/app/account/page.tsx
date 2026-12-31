import { changePassword, deleteAccount, signOut, updateName } from "@/actions/account";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ActionForm, Field, Submit } from "@/components/Form";
import { requireUser } from "@/lib/api";
import { longDate } from "@/lib/format";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  return (
    <div className="wrap max-w-2xl py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl">{user.name}</h1>
          <p className="mt-1 text-muted">{user.email}</p>
        </div>
        <form action={signOut}>
          <Submit className="btn btn-quiet" busy="Signing out…">
            Sign out
          </Submit>
        </form>
      </div>
      {user.is_demo && (
        <p className="mt-6 panel p-4 text-sm">
          This is a shared demo account, so its details can’t be changed.
        </p>
      )}
      {user.expires_at && (
        <p className="mt-6 panel p-4 text-sm">
          This account is deleted on {longDate(user.expires_at)}, with everything in it.
        </p>
      )}

      <Section title="Name">
        <ActionForm action={updateName} locked={user.is_demo} className="grid gap-4">
          <Field
            label="Name"
            name="name"
            defaultValue={user.name}
            maxLength={80}
            autoComplete="name"
            required
          />
          <Submit className="btn justify-self-start btn-quiet">Save name</Submit>
        </ActionForm>
      </Section>

      <Section title="Password">
        <ActionForm action={changePassword} locked={user.is_demo} className="grid gap-4">
          <Field
            label="Current password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
          />
          <Field
            label="New password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            minLength={10}
            maxLength={128}
            hint="At least 10 characters. You will be signed out everywhere."
            required
          />
          <Submit className="btn justify-self-start btn-quiet">Change password</Submit>
        </ActionForm>
      </Section>

      <Section title="Delete account">
        <p className="mb-4 text-sm text-muted">
          Your name, email, sign-ins and chats are deleted at once. Seats you haven’t paid for go
          back on sale within ten minutes.
        </p>
        <ConfirmDialog
          action={deleteAccount}
          trigger="Delete account"
          title="Delete your account?"
          confirm="Delete account"
          className="btn btn-danger"
          disabled={user.is_demo}
        >
          This can’t be undone. Tickets you have paid for can no longer be shown.
        </ConfirmDialog>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 border-t border-line pt-8">
      <h2 className="mb-4 text-xl">{title}</h2>
      {children}
    </section>
  );
}
