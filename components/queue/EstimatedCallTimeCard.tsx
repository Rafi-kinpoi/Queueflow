import { Card } from "@/components/Card";

type EstimatedCallTimeCardProps = {
  estimatedCallTimeLabel: string;
  quotedWaitMinutes: number;
};

export function EstimatedCallTimeCard({
  estimatedCallTimeLabel,
  quotedWaitMinutes,
}: EstimatedCallTimeCardProps) {
  return (
    <Card>
      <p className="text-sm text-stone-400">Estimated call time</p>
      <p className="mt-2 text-4xl font-bold text-cream">
        {estimatedCallTimeLabel}
      </p>
      <p className="mt-3 leading-7 text-stone-300">
        Based on the current queue pace and a quoted wait of {quotedWaitMinutes} minutes.
      </p>
    </Card>
  );
}
