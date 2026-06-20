import { Badge } from "@/components/Badge";
import type { QueueEntryStatus } from "@/lib/restaurants";

type QueueStatusProps = {
  status: QueueEntryStatus;
};

const statusLabels: Record<QueueEntryStatus, string> = {
  waiting: "Waiting",
  called: "Called",
  seated: "Seated",
  cancelled: "Cancelled",
  no_show: "No-show",
};

export function QueueStatus({ status }: QueueStatusProps) {
  const steps = ["waiting", "called", "seated"] as const;
  const activeIndex = steps.findIndex((step) => step === status);

  return (
    <div>
      <Badge tone={status === "waiting" || status === "called" ? "live" : "default"}>
        {statusLabels[status]}
      </Badge>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {steps.map((step, index) => {
          const isActive = index <= activeIndex;

          return (
            <div
              className={`rounded-lg border p-4 ${
                isActive
                  ? "border-orange-400/35 bg-orange-500/10 text-orange-200"
                  : "border-white/10 bg-white/[0.04] text-stone-400"
              }`}
              key={step}
            >
              <p className="text-sm font-bold">{statusLabels[step]}</p>
            </div>
          );
        })}
      </div>
      {status === "cancelled" || status === "no_show" ? (
        <p className="mt-4 text-sm text-stone-400">
          This queue entry is closed and no longer moving through the seating flow.
        </p>
      ) : null}
    </div>
  );
}
