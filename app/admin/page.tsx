import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { requireRole } from "@/lib/auth/server";

export const metadata = {
  title: "Admin | QueueFlow",
};

export const dynamic = "force-dynamic";

const adminLinks = [
  { href: "/staff", label: "Staff dashboard", description: "View restaurant operations." },
  { href: "/staff/queue", label: "Queue operations", description: "Monitor live queue flow." },
  { href: "/staff/reservations", label: "Reservations", description: "Review pending bookings." },
  { href: "/staff/tables", label: "Tables", description: "Audit table availability." },
];

export default async function AdminPage() {
  const user = await requireRole(["admin"]);

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Admin access</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
          QueueFlow admin
        </h1>
        <p className="mt-4 max-w-2xl leading-8 text-stone-300">
          Signed in as {user.fullName}. Manage elevated QueueFlow operations
          and review restaurant workspaces.
        </p>
      </section>

      <section className="grid gap-5 pb-12 md:grid-cols-2">
        {adminLinks.map((link) => (
          <Card key={link.href}>
            <h2 className="text-2xl font-bold text-cream">{link.label}</h2>
            <p className="mt-3 leading-7 text-stone-300">{link.description}</p>
            <Link
              className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-orange-500 px-5 text-sm font-bold text-stone-950 transition hover:bg-orange-400"
              href={link.href}
            >
              Open
            </Link>
          </Card>
        ))}
      </section>
    </Layout>
  );
}
