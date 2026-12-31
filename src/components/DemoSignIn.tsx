import { signInDemo } from "@/actions/account";
import { DEMO } from "@/lib/demo";
import { ActionForm, Submit } from "./Form";

export function DemoSignIn({ next }: { next: string }) {
  return (
    <section className="panel p-6">
      <h2 className="text-lg">Just looking?</h2>
      <p className="mt-1 text-sm text-muted">
        The demo accounts work in one click. Everybody shares them, so don’t type anything private.
      </p>
      <ActionForm action={signInDemo} className="mt-4 grid gap-3">
        <input type="hidden" name="next" value={next} />
        <Submit name="account" value="customer">
          Use demo account
        </Submit>
        <Submit name="account" value="staff" className="btn btn-quiet">
          Look around as staff
        </Submit>
      </ActionForm>
      <dl className="mt-4 grid gap-2 text-sm text-muted">
        {Object.entries(DEMO).map(([role, { email, password }]) => (
          <div key={role}>
            <dt className="font-semibold capitalize">{role}</dt>
            <dd className="font-mono text-xs break-all">
              {email}
              <br />
              {password}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
