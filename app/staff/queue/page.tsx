import { callNextCustomerAction, updateQueueEntryAction } from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import { getStaffBranchContext, getStaffQueue } from "@/lib/restaurants";

export const metadata = {
  title: "Staff Queue | QueueFlow",
};

export const dynamic = "force-dynamic";

type StaffQueuePageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

export default async function StaffQueuePage({ searchParams }: StaffQueuePageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const queue = await getStaffQueue(branchContext.selectedBranchId);

  return (
    <StaffShell branchContext={branchContext}>
      <section className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
        <div>
          <Badge>Queue management</Badge>
          <h1 className="mt-5 text-4xl font-bold text-cream">Current queue</h1>
        </div>
        <form action={callNextCustomerAction}>
          <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
          <Button>Call next customer</Button>
        </form>
      </section>
      <StaffIntegrationBanner branchContext={branchContext} focus="queue" />

      <section className="space-y-4 pb-12">
        {queue.map((entry) => (
          <Card key={entry.id}>
            <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="grid gap-4 sm:grid-cols-4">
                <Info label="Position" value={`#${entry.position}`} />
                <Info label="Guest" value={entry.guestName} />
                <Info label="Party" value={`${entry.partySize}`} />
                <Info label="Call time" value={entry.estimatedCallTimeLabel} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={entry.status === "called" ? "live" : "default"}>
                  {entry.status}
                </Badge>
                <QueueAction branchId={branchContext.selectedBranchId} entryId={entry.id} label="Seated" status="seated" />
                <QueueAction branchId={branchContext.selectedBranchId} entryId={entry.id} label="No-show" status="no_show" />
                <QueueAction branchId={branchContext.selectedBranchId} entryId={entry.id} label="Cancel" status="cancelled" />
              </div>
            </div>
          </Card>
        ))}
      </section>
    </StaffShell>
  );
}

function QueueAction({
  branchId,
  entryId,
  label,
  status,
}: {
  branchId: string;
  entryId: string;
  label: string;
  status: string;
}) {
  return (
    <form action={updateQueueEntryAction}>
      <input name="branchId" type="hidden" value={branchId} />
      <input name="entryId" type="hidden" value={entryId} />
      <input name="status" type="hidden" value={status} />
      <Button size="sm" variant="secondary">{label}</Button>
    </form>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-1 font-bold text-cream">{value}</p>
    </div>
  );
}
