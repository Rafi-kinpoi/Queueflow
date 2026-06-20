import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { CrowdForecast } from "@/lib/restaurants";

type CrowdForecastWidgetProps = {
  forecast: CrowdForecast[];
};

export function CrowdForecastWidget({ forecast }: CrowdForecastWidgetProps) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-stone-400">Crowd forecast</p>
          <h2 className="mt-1 text-2xl font-bold text-cream">
            Next arrival windows
          </h2>
        </div>
        <Badge>Explainable model</Badge>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {forecast.map((item) => (
          <div
            className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
            key={item.label}
          >
            <p className="text-sm font-semibold text-orange-300">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-cream">
              {item.waitMinutes} min
            </p>
            <p className="mt-2 text-sm text-stone-400">{item.crowdLevel}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
