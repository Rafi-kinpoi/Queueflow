import Link from "next/link";
import { signupAction } from "@/app/auth/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";

type SignupPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export const metadata = {
  title: "Sign Up | QueueFlow",
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { error } = await searchParams;

  return (
    <Layout>
      <section className="mx-auto grid max-w-5xl gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
        <div>
          <Badge>Create account</Badge>
          <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
            Join QueueFlow
          </h1>
          <p className="mt-4 leading-8 text-stone-300">
            Customer accounts can manage queues and bookings. Restaurant staff
            and admin access are assigned by an existing administrator.
          </p>
        </div>

        <Card className="h-fit shadow-glow">
          {error ? (
            <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm font-semibold text-red-200">
              {error}
            </div>
          ) : null}

          <form action={signupAction} className="mt-5 space-y-5">
            <input name="role" type="hidden" value="customer" />
            <Field label="Full name">
              <input
                autoComplete="name"
                className={inputClassName}
                name="fullName"
                required
                type="text"
              />
            </Field>
            <Field label="Email">
              <input
                autoComplete="email"
                className={inputClassName}
                name="email"
                required
                type="email"
              />
            </Field>
            <Field label="Password">
              <input
                autoComplete="new-password"
                className={inputClassName}
                minLength={6}
                name="password"
                required
                type="password"
              />
            </Field>
            <Button className="w-full">Create customer account</Button>
          </form>

          <p className="mt-5 text-sm text-stone-400">
            Already have an account?{" "}
            <Link className="font-semibold text-orange-300" href="/auth/login">
              Log in
            </Link>
          </p>
        </Card>
      </section>
    </Layout>
  );
}

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none transition placeholder:text-stone-500 focus:border-orange-300 focus:ring-2 focus:ring-orange-300/25";

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-stone-300">{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}
