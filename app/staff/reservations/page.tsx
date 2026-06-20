import {
  assignReservationTableAction,
  updateReservationStatusAction,
} from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import { getStaffBranchContext, getStaffReservations } from "@/lib/restaurants";

export const metadata = {
  title: "Staff Reservations | QueueFlow",
};

export const dynamic = "force-dynamic";

type StaffReservationsPageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

export default async function StaffReservationsPage({
  searchParams,
}: StaffReservationsPageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const reservations = await getStaffReservations(branchContext.selectedBranchId);

  return (
    <StaffShell branchContext={branchContext}>
      <section className="pb-8">
        <Badge>Reservation management</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream">
          Pending reservations
        </h1>
      </section>
      <StaffIntegrationBanner branchContext={branchContext} focus="reservations" />

      <section className="space-y-5 pb-12">
        {reservations.map((reservation) => (
          <Card key={reservation.id}>
            <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-bold text-cream">
                    {reservation.guestName}
                  </h2>
                  <Badge>{reservation.status}</Badge>
                </div>
                <p className="mt-2 text-stone-300">
                  {reservation.restaurantName} · {reservation.reservationDate} at{" "}
                  {reservation.reservationTime} · party of {reservation.partySize}
                </p>
                <p className="mt-3 text-sm text-stone-400">
                  {reservation.notes ?? "No notes"}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ReservationAction
                    branchId={branchContext.selectedBranchId}
                    label="Confirm"
                    reservationId={reservation.id}
                    status="confirmed"
                  />
                  <ReservationAction
                    branchId={branchContext.selectedBranchId}
                    label="Reject"
                    reservationId={reservation.id}
                    status="cancelled"
                  />
                </div>
              </div>

              <form action={assignReservationTableAction}>
                <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
                <input name="reservationId" type="hidden" value={reservation.id} />
                <label className="block">
                  <span className="text-sm font-semibold text-stone-300">
                    Assign table
                  </span>
                  <select
                    className="mt-2 w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none focus:border-orange-300"
                    name="tableId"
                  >
                    {reservation.availableTables.map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.tableNumber} · {table.section} · {table.capacity} seats · {table.status}
                      </option>
                    ))}
                  </select>
                </label>
                <Button className="mt-3 w-full" variant="secondary">
                  Assign table
                </Button>
              </form>
            </div>
          </Card>
        ))}
      </section>
    </StaffShell>
  );
}

function ReservationAction({
  branchId,
  label,
  reservationId,
  status,
}: {
  branchId: string;
  label: string;
  reservationId: string;
  status: string;
}) {
  return (
    <form action={updateReservationStatusAction}>
      <input name="branchId" type="hidden" value={branchId} />
      <input name="reservationId" type="hidden" value={reservationId} />
      <input name="status" type="hidden" value={status} />
      <Button size="sm" variant={status === "confirmed" ? "primary" : "secondary"}>
        {label}
      </Button>
    </form>
  );
}
