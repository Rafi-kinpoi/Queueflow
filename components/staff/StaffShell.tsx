import Link from "next/link";
import { redirect } from "next/navigation";
import { Layout } from "@/components/Layout";
import { getCurrentUser } from "@/lib/auth/server";
import type { StaffBranchContext } from "@/lib/restaurants";

const staffLinks = [
  { href: "/staff", label: "Overview" },
  { href: "/staff/queue", label: "Queue" },
  { href: "/staff/reservations", label: "Reservations" },
  { href: "/staff/tables", label: "Tables" },
  { href: "/staff/menu", label: "Menu" },
  { href: "/staff/insights", label: "Insights" },
  { href: "/staff/demo", label: "Interactive Demo" },
  { href: "/for-restaurants/success-demo", label: "Success Demo" },
  { href: "/for-restaurants/integration-demo", label: "Integration Demo" },
];

export async function StaffShell({
  branchContext,
  children,
}: {
  branchContext?: StaffBranchContext;
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (branchContext?.canOnboard && branchContext.branches.length === 0) {
    redirect("/onboarding/restaurant");
  }

  if (branchContext && branchContext.branches.length === 0) {
    redirect("/restaurants");
  }

  return (
    <Layout>
      <div className="py-6">
        <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-2 lg:grid-cols-[1fr_auto] lg:items-center">
          <nav className="flex gap-3 overflow-x-auto">
            {staffLinks.map((link) => (
              <Link
                className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-stone-200 transition hover:border-orange-400/35 hover:text-orange-300"
                href={
                  branchContext?.selectedBranchId
                    ? `${link.href}?branchId=${branchContext.selectedBranchId}`
                    : link.href
                }
                key={link.href}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {branchContext && branchContext.branches.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto lg:justify-end">
              {branchContext.branches.map((branch) => (
                <Link
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    branch.id === branchContext.selectedBranchId
                      ? "bg-orange-500 text-stone-950"
                      : "border border-white/10 bg-stone-950/55 text-stone-200 hover:border-orange-400/35 hover:text-orange-300"
                  }`}
                  href={`?branchId=${branch.id}`}
                  key={branch.id}
                >
                  {branch.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {children}
    </Layout>
  );
}
