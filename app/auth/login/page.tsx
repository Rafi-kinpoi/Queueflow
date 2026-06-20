import Link from "next/link";
import { loginAction } from "@/app/auth/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export const metadata = {
  title: "Log In | QueueFlow",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error, message } = await searchParams;

  return (
    <Layout>
      <section className="mx-auto grid max-w-5xl gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
        <div>
          <Badge>Secure access</Badge>
          <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
            Log in to QueueFlow
          </h1>
          <p className="mt-4 leading-8 text-stone-300">
            Access customer reservations, queue dashboards, and restaurant staff
            tools with your assigned role.
          </p>
        </div>

        <Card className="h-fit shadow-glow">
          {error ? <Alert tone="error" text={error} /> : null}
          {message ? <Alert tone="success" text={message} /> : null}

          <form action={loginAction} className="mt-5 space-y-5">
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
                autoComplete="current-password"
                className={inputClassName}
                name="password"
                required
                type="password"
              />
            </Field>
            <Button className="w-full">Log in</Button>
          </form>

          <p className="mt-5 text-sm text-stone-400">
            New to QueueFlow?{" "}
            <Link className="font-semibold text-orange-300" href="/auth/signup">
              Create an account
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

function Alert({ text, tone }: { text: string; tone: "error" | "success" }) {
  return (
    <div
      className={`rounded-lg border p-4 text-sm font-semibold ${
        tone === "error"
          ? "border-red-400/30 bg-red-500/10 text-red-200"
          : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
      }`}
    >
      {text}
    </div>
  );
}
