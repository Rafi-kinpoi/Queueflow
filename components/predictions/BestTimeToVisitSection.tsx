import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { SmartPrediction } from "@/lib/restaurants";

type BestTimeToVisitSectionProps = {
  prediction: SmartPrediction;
};

export function BestTimeToVisitSection({
  prediction,
}: BestTimeToVisitSectionProps) {
  return (
    <Card>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-stone-400">Best time to visit</p>
          <h2 className="mt-1 text-3xl font-bold text-cream">
            {prediction.bestTimeToVisit}
          </h2>
          <p className="mt-3 leading-7 text-stone-300">
            This recommendation compares current wait, travel time, queue
            length, average party size, and current seating pace.
          </p>
        </div>
        <Badge tone={prediction.crowdLevel === "Low crowd" ? "live" : "default"}>
          {prediction.crowdLevel}
        </Badge>
      </div>
    </Card>
  );
}
