import { acceptStaffInvitationAction } from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { getCurrentUser } from "@/lib/auth/server";

type StaffInvitePageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
};

export const metadata = {
  title: "Accept Staff Invite | QueueFlow",
};

export default async function StaffInvitePage({
  params,
  searchParams,
}: StaffInvitePageProps) {
  const [{ token }, { error }] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser();

  return (
    <Layout>
      <section className="mx-auto grid max-w-5xl gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
        <div>
          <Badge>Branch invitation</Badge>
          <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
            Accept your QueueFlow staff invite
          </h1>
          <p className="mt-4 leading-8 text-stone-300">
            Staff invitations are branch-scoped, so accepting this link only
            grants access to the restaurant branch that invited you.
          </p>
        </div>

        <Card className="h-fit shadow-glow">
          {error ? (
            <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm font-semibold text-red-200">
              {error}
            </div>
          ) : null}

          {user ? (
            <form action={acceptStaffInvitationAction} className="space-y-5">
              <input name="token" type="hidden" value={token} />
              <div>
                <p className="text-sm text-stone-400">Signed in as</p>
                <p className="mt-1 font-bold text-cream">{user.email}</p>
              </div>
              <Button className="w-full">Accept invitation</Button>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="leading-7 text-stone-300">
                Log in or create an account with the invited email, then return
                to this invitation link.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button className="w-full" href="/auth/login">Log in</Button>
                <Button className="w-full" href="/auth/signup" variant="secondary">
                  Sign up
                </Button>
              </div>
            </div>
          )}
        </Card>
      </section>
    </Layout>
  );
}
