import Link from "next/link";
import { inviteStaffAction } from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import {
  getStaffBranchContext,
  getCurrentNotifications,
  getStaffAnalytics,
  getStaffOverview,
  getStaffQueue,
  getStaffReservations,
} from "@/lib/restaurants";

export const metadata = {
  title: "Staff Dashboard | QueueFlow",
  description: "Restaurant staff operations dashboard.",
};

export const dynamic = "force-dynamic";

type StaffPageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

export default async function StaffPage({ searchParams }: StaffPageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const [overview, analytics, queue, reservations, notifications] = await Promise.all([
    getStaffOverview(branchContext.selectedBranchId),
    getStaffAnalytics(branchContext.selectedBranchId),
    getStaffQueue(branchContext.selectedBranchId),
    getStaffReservations(branchContext.selectedBranchId),
    getCurrentNotifications(branchContext.selectedBranchId),
  ]);

  return (
    <StaffShell branchContext={branchContext}>
      <section className="pb-8">
        <Badge>Staff dashboard</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
          {branchContext.selectedBranchName} operations
        </h1>
        <p className="mt-4 max-w-2xl leading-8 text-stone-300">
          Manage queue flow, reservations, table status, and menus from one
          dark, fast-scanning workspace.
        </p>
      </section>
      <StaffIntegrationBanner branchContext={branchContext} focus="overview" />

      <section className="grid gap-4 pb-10 md:grid-cols-4">
        <Metric label="Current waiting groups" value={`${overview.waitingGroups}`} />
        <Metric label="Available seats" value={`${overview.availableSeats}`} />
        <Metric label="Reservations today" value={`${overview.reservationsToday}`} />
        <Metric label="Occupancy" value={`${overview.occupancyPercentage}%`} />
      </section>

      <section className="grid gap-4 pb-10 md:grid-cols-4">
        <Metric label="Daily queue count" value={`${analytics.dailyQueueCount}`} />
        <Metric label="Average wait" value={`${analytics.averageWaitMinutes} min`} />
        <Metric label="Analytics reservations" value={`${analytics.reservationCount}`} />
        <Metric label="Peak hour" value={analytics.peakHour} />
      </section>

      <section className="grid gap-5 pb-12 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-cream">Queue snapshot</h2>
            <Link
              className="text-sm font-semibold text-orange-300"
              href={`/staff/queue?branchId=${branchContext.selectedBranchId}`}
            >
              Manage
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {queue.slice(0, 4).map((entry) => (
              <div className="flex items-center justify-between rounded-lg bg-stone-950/55 p-4" key={entry.id}>
                <div>
                  <p className="font-bold text-cream">{entry.guestName}</p>
                  <p className="mt-1 text-sm text-stone-400">Party of {entry.partySize}</p>
                </div>
                <Badge>{entry.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-cream">Pending reservations</h2>
            <Link
              className="text-sm font-semibold text-orange-300"
              href={`/staff/reservations?branchId=${branchContext.selectedBranchId}`}
            >
              Review
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {reservations.slice(0, 4).map((reservation) => (
              <div className="rounded-lg bg-stone-950/55 p-4" key={reservation.id}>
                <p className="font-bold text-cream">{reservation.guestName}</p>
                <p className="mt-1 text-sm text-stone-400">
                  {reservation.restaurantName} · {reservation.reservationTime} · party of {reservation.partySize}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {notifications.length > 0 ? (
        <section className="pb-12">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-cream">Operations notifications</h2>
              <Badge>{notifications.length} live</Badge>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {notifications.slice(0, 3).map((notification) => (
                <div className="rounded-lg bg-stone-950/55 p-4" key={notification.id}>
                  <p className="font-bold text-cream">{notification.title}</p>
                  <p className="mt-1 text-sm text-stone-400">{notification.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      ) : null}

      <section className="grid gap-4 pb-12 md:grid-cols-2 xl:grid-cols-4">
        {restaurantBenefits.map((benefit) => (
          <Card key={benefit.title}>
            <h2 className="text-lg font-bold text-cream">{benefit.title}</h2>
            <p className="mt-3 text-sm leading-6 text-stone-400">
              {benefit.description}
            </p>
          </Card>
        ))}
      </section>

      {canInviteStaff(branchContext) ? (
        <section className="pb-12">
          <Card>
            <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <Badge>Staff invite</Badge>
                <h2 className="mt-4 text-2xl font-bold text-cream">
                  Invite branch staff
                </h2>
                <p className="mt-3 leading-7 text-stone-300">
                  Creates a pending branch-scoped invitation. Admins can match
                  the email to a Supabase user until automated acceptance is
                  added.
                </p>
              </div>
              <form action={inviteStaffAction} className="grid gap-3 md:grid-cols-[1fr_12rem_auto]">
                <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
                <input
                  className={inputClassName}
                  name="email"
                  placeholder="staff@example.com"
                  required
                  type="email"
                />
                <select className={inputClassName} defaultValue="staff" name="role">
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                </select>
                <Button>Invite</Button>
              </form>
            </div>
          </Card>
        </section>
      ) : null}
    </StaffShell>
  );
}

function canInviteStaff(context: Awaited<ReturnType<typeof getStaffBranchContext>>) {
  const selected = context.branches.find(
    (branch) => branch.id === context.selectedBranchId,
  );

  return selected?.role === "owner" || selected?.role === "manager" || selected?.role === "admin";
}

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none transition placeholder:text-stone-500 focus:border-orange-300 focus:ring-2 focus:ring-orange-300/25";

const restaurantBenefits = [
  {
    title: "Reduce queue abandonment",
    description: "Give guests live queue visibility before they arrive.",
  },
  {
    title: "Improve turnover",
    description: "Keep table and available-seat signals current.",
  },
  {
    title: "Manage reservations",
    description: "Review bookings and assign tables by branch.",
  },
  {
    title: "Track demand",
    description: "Use queue and wait-time insights to plan service.",
  },
];

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
    </Card>
  );
}
