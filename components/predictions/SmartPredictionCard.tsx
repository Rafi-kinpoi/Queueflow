import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { SmartPrediction } from "@/lib/restaurants";

type SmartPredictionCardProps = {
  prediction: SmartPrediction;
  compact?: boolean;
};

export function SmartPredictionCard({
  compact = false,
  prediction,
}: SmartPredictionCardProps) {
  return (
    <Card className={compact ? "mt-4" : "shadow-glow"}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-orange-300">
            Smart prediction
          </p>
          <h2 className={`${compact ? "text-xl" : "text-2xl"} mt-1 font-bold text-cream`}>
            Wait before you go
          </h2>
        </div>
        <Badge tone={prediction.crowdLevel === "Low crowd" ? "live" : "default"}>
          {prediction.confidence}% confidence
        </Badge>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <PredictionMetric
          label="Current wait"
          value={`${prediction.currentWaitMinutes} min`}
        />
        <PredictionMetric
          label="Upon arrival"
          value={`${prediction.predictedWaitMinutes} min`}
        />
      </div>

      <div className="mt-4 rounded-lg border border-orange-400/25 bg-orange-500/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-bold text-cream">{prediction.crowdLevel}</p>
          <p className="text-sm text-orange-200">
            {prediction.travelTimeMinutes} min travel
          </p>
        </div>
        {!compact ? (
          <p className="mt-3 leading-7 text-stone-300">{prediction.explanation}</p>
        ) : null}
      </div>
    </Card>
  );
}

function PredictionMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-cream">{value}</p>
    </div>
  );
}
