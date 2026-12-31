import Link from "next/link";
import { signUp } from "@/actions/account";
import { DemoSignIn } from "@/components/DemoSignIn";
import { SignUpFields } from "@/components/SignUpFields";
import { safePath } from "@/lib/navigation";

export const metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const next = safePath((await searchParams).next);
  return (
    <div className="wrap grid max-w-4xl gap-10 py-10 md:grid-cols-[1fr_20rem] md:py-16">
      <div>
        <h1 className="text-3xl">Create an account</h1>
        <p className="mt-2 text-sm text-muted">
          It is deleted after 7 days, with everything in it. See the{" "}
          <Link href="/privacy" className="link">
            privacy page
          </Link>
          .
        </p>
        <SignUpFields action={signUp} next={next} />
        <p className="mt-6 text-sm text-muted">
          Already have one?{" "}
          <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="link">
            Sign in
          </Link>
        </p>
      </div>
      <DemoSignIn next={next} />
    </div>
  );
}
