"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

const customerFlowWeek = [
  { label: "Mon", value: 142 },
  { label: "Tue", value: 158 },
  { label: "Wed", value: 151 },
  { label: "Thu", value: 173 },
  { label: "Fri", value: 214 },
  { label: "Sat", value: 248 },
  { label: "Sun", value: 226 },
];

const hourlyQueue = [
  { label: "11", value: 4 },
  { label: "12", value: 11 },
  { label: "13", value: 18 },
  { label: "14", value: 9 },
  { label: "17", value: 7 },
  { label: "18", value: 14 },
  { label: "19", value: 22 },
  { label: "20", value: 17 },
];

const funnel = [
  { label: "Restaurant Views", value: 842, width: "100%" },
  { label: "Queue Joins", value: 236, width: "78%" },
  { label: "Reservations", value: 124, width: "58%" },
  { label: "Completed Visits", value: 103, width: "44%" },
];

const aiInsights = [
  { label: "Predicted peak hour", value: "7:15 PM", detail: "Demand forecast: 24 waiting groups" },
  { label: "Predicted slow period", value: "3:00-4:30 PM", detail: "Best window for breaks and prep" },
  { label: "Staffing recommendation", value: "+2 floor staff", detail: "Schedule from 6:30-8:30 PM" },
  { label: "Table preparation timing", value: "Prepare at 6:50 PM", detail: "Open six seats before dinner peak" },
  { label: "Expected demand tomorrow", value: "312 guests", detail: "8% above this Friday's baseline" },
];

export function RestaurantSuccessDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <>
      <Card className="mb-8 shadow-glow">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge tone={enabled ? "live" : "default"}>
              Restaurant Demo Mode {enabled ? "ON" : "OFF"}
            </Badge>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Simulate a busy Tokyo restaurant operating day
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-stone-300">
              This presentation mode uses realistic mock acquisition, queue,
              reservation, table, and customer-flow data. It does not write
              to Supabase or affect the existing customer Demo Mode.
            </p>
          </div>
          <button
            aria-pressed={enabled}
            className={`inline-flex h-12 items-center justify-center gap-3 rounded-lg border px-5 text-sm font-bold transition ${
              enabled
                ? "border-orange-300/60 bg-orange-500 text-stone-950 shadow-glow"
                : "border-white/10 bg-white/[0.04] text-stone-300 hover:border-orange-400/40"
            }`}
            onClick={() => setEnabled((value) => !value)}
            type="button"
          >
            <span className={`h-2.5 w-2.5 rounded-full ${enabled ? "bg-stone-950" : "bg-stone-500"}`} />
            Turn demo {enabled ? "off" : "on"}
          </button>
        </div>
      </Card>

      {!enabled ? (
        <Card>
          <h2 className="text-2xl font-bold text-cream">Restaurant demo paused</h2>
          <p className="mt-3 leading-7 text-stone-300">
            Turn Restaurant Demo Mode on to show the success dashboard, recovery
            funnel, AI business insights, and QueueFlow impact report.
          </p>
        </Card>
      ) : (
        <div className="space-y-10">
          <section>
            <SectionHeading
              badge="Customer acquisition dashboard"
              title="Today’s attributable customer flow"
              description="Mock ecosystem metrics that QueueFlow can calculate without restaurant sales data."
            />
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Metric label="Restaurant views" value="842" change="+21% week over week" />
              <Metric label="Queue joins" value="236" change="28% of views" />
              <Metric label="Reservation requests" value="124" change="15% of views" />
              <Metric label="Completed visits" value="103" change="Attributed to QueueFlow" />
              <Metric label="Customers retained" value="41" change="Virtual queue" />
              <Metric label="Average party size" value="2.8" change="Across completed visits" />
            </div>
            <Card className="mt-5">
              <ChartHeader title="Weekly customer flow" value="1,312 guests" />
              <BarChart data={customerFlowWeek} formatValue={(value) => `${value}`} />
            </Card>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <Card>
              <SectionHeading
                badge="Queue retention"
                title="More guests complete their visit"
                description="Queue cancellations, no-shows, and completed visits provide an attributable retention signal."
              />
              <div className="mt-5 grid grid-cols-3 gap-3">
                <CompactMetric label="Queue abandonment" value="9.4%" />
                <CompactMetric label="Completed after queue" value="41" />
                <CompactMetric label="Abandonment change" value="-32%" />
              </div>
              <div className="mt-6 space-y-4">
                <ComparisonBar label="Without QueueFlow" value={14} max={18} tone="muted" suffix="14%" />
                <ComparisonBar label="With QueueFlow" value={9.4} max={18} tone="orange" suffix="9.4%" />
              </div>
            </Card>

            <Card>
              <SectionHeading
                badge="Queue intelligence"
                title="Live demand and wait signals"
                description="Current operations and predicted customer experience."
              />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <CompactMetric label="Current queue" value="12 groups" />
                <CompactMetric label="Average wait" value="19 min" />
                <CompactMetric label="Queue conversion" value="76%" />
                <CompactMetric label="Peak wait" value="7:00-8:15 PM" />
              </div>
              <div className="mt-4 rounded-lg border border-orange-400/25 bg-orange-500/10 p-4">
                <p className="text-sm text-orange-200">Predicted wait time</p>
                <p className="mt-1 text-3xl font-bold text-cream">24 minutes</p>
              </div>
            </Card>
          </section>

          <section>
            <SectionHeading
              badge="Queue by hour"
              title="Peak waiting period"
              description="Waiting groups rise around lunch and reach the daily peak during dinner."
            />
            <Card className="mt-5">
              <BarChart data={hourlyQueue} formatValue={(value) => `${value}`} />
            </Card>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <Card>
              <SectionHeading
                badge="Reservation performance"
                title="Booking conversion"
                description="How reservation requests convert into confirmed dining visits."
              />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <CompactMetric label="Reservations today" value="34" />
                <CompactMetric label="Confirmed" value="31" />
                <CompactMetric label="No-show rate" value="5.8%" />
                <CompactMetric label="Conversion rate" value="91%" />
              </div>
            </Card>

            <Card>
              <SectionHeading
                badge="Table utilization"
                title="Dining room productivity"
                description="Mock table and seat performance across today’s operating hours."
              />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <CompactMetric label="Table utilization" value="84%" />
                <CompactMetric label="Seat utilization" value="78%" />
                <CompactMetric label="Average dining" value="54 min" />
                <CompactMetric label="Turnover rate" value="2.7x" />
              </div>
              <div className="mt-5">
                <ComparisonBar label="Table utilization" value={84} max={100} tone="orange" suffix="84%" />
                <div className="mt-4">
                  <ComparisonBar label="Seat utilization" value={78} max={100} tone="green" suffix="78%" />
                </div>
              </div>
            </Card>
          </section>

          <section>
            <SectionHeading
              badge="AI business insights"
              title="Tomorrow’s operating recommendations"
              description="Explainable mock insights derived from queue, reservation, and table events."
            />
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {aiInsights.map((insight) => (
                <Card key={insight.label}>
                  <p className="text-sm text-stone-400">{insight.label}</p>
                  <p className="mt-2 text-xl font-bold text-cream">{insight.value}</p>
                  <p className="mt-3 text-sm leading-6 text-orange-200">{insight.detail}</p>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading
              badge="Lost customer recovery"
              title="QueueFlow conversion funnel"
              description="Track how restaurant discovery becomes measurable completed visits."
            />
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
              <Card>
                <div className="space-y-4">
                  {funnel.map((step) => (
                    <div key={step.label}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-stone-300">{step.label}</p>
                        <p className="font-bold text-cream">{step.value}</p>
                      </div>
                      <div className="h-10 rounded-lg bg-stone-950/65">
                        <div
                          className="h-full rounded-lg bg-orange-500"
                          style={{ width: step.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <div className="grid gap-4">
                <Metric label="Potential lost customers" value="59" change="Before intervention" />
                <Metric label="Potential lost visits" value="59" change="Before intervention" />
                <Metric label="Recovered customers" value="41" change="Through QueueFlow" />
              </div>
            </div>
          </section>

          <section>
            <SectionHeading
              badge="QueueFlow impact"
              title="Operations with and without QueueFlow"
              description="A presentation comparison of the same restaurant under two operating models."
            />
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <ImpactColumn
                title="Without QueueFlow"
                items={["Longer waits", "Higher queue abandonment", "Lower occupancy", "Fewer completed visits"]}
                tone="muted"
              />
              <ImpactColumn
                title="With QueueFlow"
                items={["Better occupancy", "More completed visits", "More reservations", "Stronger customer flow"]}
                tone="orange"
              />
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <ImpactKpi value="+27%" label="Completed visits" />
              <ImpactKpi value="-32%" label="Queue abandonment" />
              <ImpactKpi value="+18%" label="Table utilization" />
            </div>
          </section>

          <Card className="border-orange-400/35 bg-orange-500/10 shadow-glow">
            <Badge>Investor summary</Badge>
            <h2 className="mt-4 text-3xl font-bold text-cream">
              QueueFlow helped this restaurant
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <InvestorResult value="103" label="Attributed completed visits" />
              <InvestorResult value="18" label="Additional customers served" />
              <InvestorResult value="27%" label="Queue abandonment reduction" />
              <InvestorResult value="18%" label="Table utilization improvement" />
            </div>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button href="/for-restaurants/integration-demo">View integration demo</Button>
            <Button href="/for-restaurants" variant="secondary">Back to restaurant overview</Button>
          </div>
        </div>
      )}
    </>
  );
}

function SectionHeading({
  badge,
  description,
  title,
}: {
  badge: string;
  description: string;
  title: string;
}) {
  return (
    <div>
      <Badge>{badge}</Badge>
      <h2 className="mt-4 text-2xl font-bold text-cream">{title}</h2>
      <p className="mt-2 max-w-3xl leading-7 text-stone-300">{description}</p>
    </div>
  );
}

function Metric({ change, label, value }: { change: string; label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
      <p className="mt-3 text-sm font-semibold text-orange-300">{change}</p>
    </Card>
  );
}

function CompactMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-stone-950/55 p-4">
      <p className="text-xs text-stone-400">{label}</p>
      <p className="mt-2 text-xl font-bold text-cream">{value}</p>
    </div>
  );
}

function ChartHeader({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h3 className="text-xl font-bold text-cream">{title}</h3>
      <p className="text-2xl font-bold text-orange-300">{value}</p>
    </div>
  );
}

function BarChart({
  data,
  formatValue,
}: {
  data: Array<{ label: string; value: number }>;
  formatValue: (value: number) => string;
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="mt-6 grid h-56 grid-cols-[repeat(auto-fit,minmax(2.5rem,1fr))] items-end gap-3">
      {data.map((item) => (
        <div className="flex h-full min-w-0 flex-col justify-end" key={item.label}>
          <p className="mb-2 truncate text-center text-xs font-semibold text-orange-200">
            {formatValue(item.value)}
          </p>
          <div
            className="min-h-3 rounded-t-lg bg-orange-500"
            style={{ height: `${Math.max(8, (item.value / max) * 100)}%` }}
          />
          <p className="mt-2 text-center text-xs text-stone-400">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

function ComparisonBar({
  label,
  max,
  suffix,
  tone,
  value,
}: {
  label: string;
  max: number;
  suffix: string;
  tone: "green" | "muted" | "orange";
  value: number;
}) {
  const tones = {
    green: "bg-emerald-500",
    muted: "bg-stone-600",
    orange: "bg-orange-500",
  };

  return (
    <div>
      <div className="mb-2 flex justify-between gap-3 text-sm">
        <span className="text-stone-300">{label}</span>
        <span className="font-bold text-cream">{suffix}</span>
      </div>
      <div className="h-3 rounded-full bg-stone-950/65">
        <div
          className={`h-full rounded-full ${tones[tone]}`}
          style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

function ImpactColumn({
  items,
  title,
  tone,
}: {
  items: string[];
  title: string;
  tone: "muted" | "orange";
}) {
  return (
    <Card className={tone === "orange" ? "border-orange-400/35 bg-orange-500/[0.06]" : ""}>
      <h3 className="text-2xl font-bold text-cream">{title}</h3>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div
            className="flex items-center gap-3 rounded-lg border border-white/10 bg-stone-950/55 p-4"
            key={item}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${tone === "orange" ? "bg-orange-300" : "bg-stone-500"}`} />
            <p className="font-semibold text-stone-200">{item}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ImpactKpi({ label, value }: { label: string; value: string }) {
  return (
    <Card className="text-center">
      <p className="text-4xl font-black text-orange-300">{value}</p>
      <p className="mt-2 font-semibold text-stone-300">{label}</p>
    </Card>
  );
}

function InvestorResult({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-orange-300/25 bg-stone-950/55 p-5">
      <p className="text-3xl font-black text-orange-300">{value}</p>
      <p className="mt-2 text-sm font-semibold text-stone-300">{label}</p>
    </div>
  );
}
