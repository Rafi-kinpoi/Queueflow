import { updateTableStatusAction } from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import { getStaffBranchContext, getStaffTables } from "@/lib/restaurants";
import type { StaffTableStatus } from "@/lib/restaurants";

export const metadata = {
  title: "Staff Tables | QueueFlow",
};

export const dynamic = "force-dynamic";

const tableStatuses: Array<{ label: string; value: StaffTableStatus }> = [
  { label: "Empty", value: "available" },
  { label: "Occupied", value: "occupied" },
  { label: "Reserved", value: "reserved" },
  { label: "Cleaning", value: "cleaning" },
];

type StaffTablesPageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

export default async function StaffTablesPage({ searchParams }: StaffTablesPageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const tables = await getStaffTables(branchContext.selectedBranchId);

  return (
    <StaffShell branchContext={branchContext}>
      <section className="pb-8">
        <Badge>Table management</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream">Dining room tables</h1>
      </section>
      <StaffIntegrationBanner branchContext={branchContext} focus="tables" />

      <section className="grid gap-4 pb-12 md:grid-cols-2 xl:grid-cols-3">
        {tables.map((table) => (
          <Card key={table.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-cream">
                  Table {table.tableNumber}
                </h2>
                <p className="mt-2 text-stone-300">
                  {table.section} · {table.capacity} seats
                </p>
              </div>
              <Badge tone={table.status === "available" ? "live" : "default"}>
                {formatStatus(table.status)}
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              {tableStatuses.map((status) => (
                <form action={updateTableStatusAction} key={status.value}>
                  <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
                  <input name="tableId" type="hidden" value={table.id} />
                  <input name="status" type="hidden" value={status.value} />
                  <Button
                    className="w-full"
                    size="sm"
                    variant={table.status === status.value ? "primary" : "secondary"}
                  >
                    {status.label}
                  </Button>
                </form>
              ))}
            </div>
          </Card>
        ))}
      </section>
    </StaffShell>
  );
}

function formatStatus(status: string) {
  return status === "available"
    ? "Empty"
    : status.charAt(0).toUpperCase() + status.slice(1);
}
