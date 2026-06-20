import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { SmartQueueAdvice } from "@/lib/queue-timing";

export function SmartQueueAdviceCard({ advice }: { advice: SmartQueueAdvice }) {
  return (
    <Card className="border-orange-400/25 bg-orange-500/[0.06]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-orange-300">
            Smart Queue Advice
          </p>
          <h3 className="mt-2 text-2xl font-bold text-cream">
            {advice.recommendation}
          </h3>
        </div>
        <Badge tone={advice.recommendation === "Join Now" ? "live" : "default"}>
          {advice.predictedWaitUponArrival} min on arrival
        </Badge>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Metric label="Current wait" value={`${advice.estimatedWaitMinutes} min`} />
        <Metric label="Estimated travel" value={`${advice.travelTimeMinutes} min`} />
      </div>

      <div className="mt-4 rounded-lg border border-white/10 bg-stone-950/55 p-4">
        <p className="font-bold text-cream">{advice.message}</p>
        <p className="mt-2 text-sm leading-6 text-stone-400">{advice.reason}</p>
        <p className="mt-2 text-xs font-semibold text-orange-200">
          Calculated at {advice.evaluatedAtLabel} Japan time
        </p>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-stone-950/55 p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-cream">{value}</p>
    </div>
  );
}
