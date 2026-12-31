import Link from "next/link";
import { signIn } from "@/actions/account";
import { DemoSignIn } from "@/components/DemoSignIn";
import { ActionForm, Field, Submit } from "@/components/Form";
import { safePath } from "@/lib/navigation";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const query = await searchParams;
  const next = safePath(query.next);
  return (
    <div className="wrap grid max-w-4xl gap-10 py-10 md:grid-cols-[1fr_20rem] md:py-16">
      <div>
        <h1 className="text-3xl">Sign in</h1>
        {query.notice === "password" && (
          <p role="status" className="mt-3 text-sm font-medium text-good">
            Password changed. Sign in with the new one.
          </p>
        )}
        <ActionForm action={signIn} className="mt-6 grid gap-5">
          <input type="hidden" name="next" value={next} />
          <Field label="Email" name="email" type="email" autoComplete="username" required />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <Submit busy="Signing in…">Sign in</Submit>
        </ActionForm>
        <p className="mt-6 text-sm text-muted">
          New here?{" "}
          <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="link">
            Create an account
          </Link>
        </p>
      </div>
      <DemoSignIn next={next} />
    </div>
  );
}
