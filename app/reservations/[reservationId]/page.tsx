import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { requireRole } from "@/lib/auth/server";
import { getReservationDetails } from "@/lib/restaurants";

type ReservationDetailsPageProps = {
  params: Promise<{
    reservationId: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ReservationDetailsPageProps) {
  const { reservationId } = await params;
  const reservation = await getReservationDetails(reservationId);

  return {
    title: reservation
      ? `Reservation at ${reservation.restaurantName} | QueueFlow`
      : "Reservation | QueueFlow",
    description: "Reservation details on QueueFlow.",
  };
}

export default async function ReservationDetailsPage({
  params,
}: ReservationDetailsPageProps) {
  await requireRole(["customer"]);
  const { reservationId } = await params;
  const reservation = await getReservationDetails(reservationId);

  if (!reservation) {
    notFound();
  }

  return (
    <Layout>
      <section className="py-8 sm:py-12">
        <Link
          className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
          href="/reservations"
        >
          Back to reservations
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
          <Card className="shadow-glow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Badge>Reservation details</Badge>
                <h1 className="mt-4 text-4xl font-bold text-cream sm:text-5xl">
                  {reservation.restaurantName}
                </h1>
                <p className="mt-3 text-lg text-stone-300">
                  {reservation.reservationDate} at {reservation.reservationTime}
                </p>
              </div>
              <Badge tone={reservation.status === "confirmed" ? "live" : "default"}>
                {formatStatus(reservation.status)}
              </Badge>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <DetailTile label="Guest" value={reservation.guestName} />
              <DetailTile label="Party size" value={`${reservation.partySize}`} />
              <DetailTile
                label="Table"
                value={
                  reservation.tableNumbers.length > 0
                    ? reservation.tableNumbers.join(", ")
                    : "Pending"
                }
              />
            </div>
          </Card>

          <Card>
            <p className="text-sm text-stone-400">Contact</p>
            <div className="mt-4 space-y-4">
              <ContactLine label="Email" value={reservation.guestEmail ?? "Not provided"} />
              <ContactLine label="Phone" value={reservation.guestPhone ?? "Not provided"} />
              <ContactLine label="Notes" value={reservation.notes ?? "No notes"} />
            </div>
            <Button
              className="mt-6 w-full"
              href={`/restaurants/${reservation.restaurantSlug}`}
              variant="secondary"
            >
              View restaurant
            </Button>
          </Card>
        </div>
      </section>
    </Layout>
  );
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-xl font-bold text-cream">{value}</p>
    </div>
  );
}

function ContactLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-1 font-semibold text-cream">{value}</p>
    </div>
  );
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
