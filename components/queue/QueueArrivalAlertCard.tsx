import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { QueueArrivalAlert } from "@/lib/queue-timing";

export function QueueArrivalAlertCard({
  alert,
  travelTimeMinutes,
}: {
  alert: QueueArrivalAlert;
  travelTimeMinutes: number;
}) {
  return (
    <Card className="border-orange-400/25 shadow-glow">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-orange-300">
            Arrival notification
          </p>
          <h2 className="mt-2 text-2xl font-bold text-cream">{alert.title}</h2>
        </div>
        <Badge tone={alert.tone}>{alert.action}</Badge>
      </div>
      <p className="mt-4 leading-7 text-stone-300">{alert.message}</p>
      <div className="mt-4 rounded-lg border border-white/10 bg-stone-950/55 p-4">
        <p className="text-sm text-stone-400">Estimated travel time</p>
        <p className="mt-1 text-2xl font-bold text-cream">
          {travelTimeMinutes} minutes
        </p>
      </div>
    </Card>
  );
}
