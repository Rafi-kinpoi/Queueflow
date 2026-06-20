import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { requireRole } from "@/lib/auth/server";
import { getReservationDashboard } from "@/lib/restaurants";
import type { ReservationSummary } from "@/lib/restaurants";

export const metadata = {
  title: "Reservations | QueueFlow",
  description: "View your upcoming and past restaurant reservations.",
};

export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  await requireRole(["customer"]);
  const dashboard = await getReservationDashboard();

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Customer dashboard</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
          Your reservations
        </h1>
        <p className="mt-4 max-w-2xl leading-8 text-stone-300">
          Track upcoming bookings and review past restaurant visits from one
          QueueFlow dashboard.
        </p>
      </section>

      <ReservationSection
        emptyText="No upcoming reservations yet."
        reservations={dashboard.upcoming}
        title="Upcoming reservations"
      />

      <ReservationSection
        emptyText="Reservation history will appear here."
        reservations={dashboard.history}
        title="Reservation history"
      />
    </Layout>
  );
}

function ReservationSection({
  emptyText,
  reservations,
  title,
}: {
  emptyText: string;
  reservations: ReservationSummary[];
  title: string;
}) {
  return (
    <section className="pb-12">
      <h2 className="text-2xl font-bold text-cream">{title}</h2>
      {reservations.length > 0 ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {reservations.map((reservation) => (
            <ReservationCard key={reservation.id} reservation={reservation} />
          ))}
        </div>
      ) : (
        <Card className="mt-5">
          <p className="text-stone-300">{emptyText}</p>
        </Card>
      )}
    </section>
  );
}

function ReservationCard({
  reservation,
}: {
  reservation: ReservationSummary;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-orange-300">
            {reservation.reservationDate} at {reservation.reservationTime}
          </p>
          <h3 className="mt-2 text-2xl font-bold text-cream">
            {reservation.restaurantName}
          </h3>
          <p className="mt-2 text-stone-300">
            Party of {reservation.partySize}
          </p>
        </div>
        <ReservationStatusBadge status={reservation.status} />
      </div>
      <Link
        className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-orange-500 px-5 text-sm font-bold text-stone-950 transition hover:bg-orange-400"
        href={`/reservations/${reservation.id}`}
      >
        View details
      </Link>
    </Card>
  );
}

function ReservationStatusBadge({
  status,
}: {
  status: ReservationSummary["status"];
}) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return <Badge tone={status === "confirmed" ? "live" : "default"}>{label}</Badge>;
}
