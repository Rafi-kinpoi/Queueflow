import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";

export const metadata = {
  title: "Restaurant Integration Demo | QueueFlow",
  description:
    "See how QueueFlow connects to digital queues, POS turnover, or manual restaurant operations.",
};

const integrations = [
  {
    badge: "Category 1 - Fully Integrated",
    title: "Integrate Existing Restaurant Systems",
    target:
      "Restaurants already using POS, queue, reservation, and established digital operations.",
    flow: ["External Queue System", "API Integration", "QueueFlow", "Customer App"],
    events: [
      "API received: 12 waiting groups",
      "QueueFlow updated: 24 minute wait",
      "Customer app updated automatically",
    ],
    source: "Queue or POS API",
    difficulty: "Medium",
    benefit: "Gain halal customer acquisition and tourism visibility without replacing systems",
  },
  {
    badge: "Category 2 - Partially Digital",
    title: "Fill Customer Visibility Gaps",
    target:
      "Restaurants with POS or reservations but no customer-facing queue and seat visibility.",
    flow: [
      "Customer Pays",
      "POS marks table complete",
      "QueueFlow opens seats",
      "Next customer notified",
    ],
    events: [
      "Payment completed",
      "Table 4 available",
      "4 seats opened",
      "Next customer notified",
    ],
    source: "Payment and table completion event",
    difficulty: "Low-Medium",
    benefit: "Add only the missing queue, reservation, or availability layer",
  },
  {
    badge: "Category 3 - Traditional",
    title: "Digital Onboarding and Basic Tools",
    target:
      "Walk-in restaurants using paper queues, phone reservations, or no digital operations.",
    flow: [
      "Staff Dashboard",
      "Manual queue update",
      "Table and reservation update",
      "Customer app updates",
    ],
    events: [
      "Staff added 2 waiting groups",
      "Table 2 marked occupied",
      "Wait time recalculated",
    ],
    source: "Restaurant staff",
    difficulty: "Low",
    benefit: "Join the halal dining ecosystem with lightweight operational support",
  },
];

const timeline = [
  {
    step: "Step 1",
    title: "Data enters QueueFlow",
    description: "API, POS event, or staff action creates an operational update.",
  },
  {
    step: "Step 2",
    title: "QueueFlow updates database",
    description: "Branch-scoped queue, table, reservation, or menu data is stored.",
  },
  {
    step: "Step 3",
    title: "Prediction engine recalculates",
    description: "Wait estimates, available seats, and timing recommendations refresh.",
  },
  {
    step: "Step 4",
    title: "Customer app updates",
    description: "Customers see the latest queue, seating, and arrival guidance.",
  },
];

export default function IntegrationDemoPage() {
  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Restaurant integration demo</Badge>
        <div className="mt-5 max-w-4xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            QueueFlow connects every partner to the halal dining ecosystem.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            QueueFlow integrates with existing systems where available and
            provides selected tools only when a restaurant has digital gaps.
            It is not a replacement restaurant management platform.
          </p>
        </div>
      </section>

      <section className="space-y-6 pb-12">
        {integrations.map((integration, integrationIndex) => (
          <Card className="shadow-glow" key={integration.title}>
            <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <Badge>{integration.badge}</Badge>
                <h2 className="mt-4 text-3xl font-bold text-cream">
                  {integration.title}
                </h2>
                <p className="mt-3 leading-7 text-stone-300">
                  {integration.target}
                </p>
                <div className="mt-5 space-y-3">
                  {integration.events.map((event, eventIndex) => (
                    <div
                      className="flex items-center gap-3 rounded-lg border border-white/10 bg-stone-950/55 p-4"
                      key={event}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-black text-stone-950">
                        {eventIndex + 1}
                      </span>
                      <p className="font-semibold text-stone-200">{event}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-orange-300">
                  Live integration flow
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-4">
                  {integration.flow.map((step, stepIndex) => (
                    <div className="relative" key={step}>
                      <div className="flex min-h-28 items-center justify-center rounded-lg border border-orange-400/25 bg-orange-500/10 p-4 text-center font-bold text-cream">
                        {step}
                      </div>
                      {stepIndex < integration.flow.length - 1 ? (
                        <span className="absolute -right-3 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-orange-500 font-black text-stone-950 md:flex">
                          →
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <FlowMetric label="Data source" value={integration.source} />
                  <FlowMetric label="Setup difficulty" value={integration.difficulty} />
                  <FlowMetric label="Primary benefit" value={integration.benefit} />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Integration path {integrationIndex + 1} of 3
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 border-t border-white/10 pt-6 md:grid-cols-2 xl:grid-cols-4">
              {timeline.map((item) => (
                <div
                  className="rounded-lg border border-white/10 bg-stone-950/55 p-4"
                  key={`${integration.title}-${item.step}`}
                >
                  <p className="text-xs font-semibold text-orange-300">{item.step}</p>
                  <h3 className="mt-2 font-bold text-cream">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </section>

      <section className="pb-12">
        <Badge>Integration comparison</Badge>
        <h2 className="mt-4 text-3xl font-bold text-cream">
          Choose the best starting point
        </h2>
        <div className="mt-5 overflow-x-auto rounded-lg border border-white/10">
          <table className="min-w-[960px] w-full border-collapse text-left">
            <thead className="bg-orange-500/10 text-sm text-orange-200">
              <tr>
                {[
                  "Integration Type",
                  "Restaurant Situation",
                  "Data Source",
                  "Setup Difficulty",
                  "Benefit",
                ].map((heading) => (
                  <th className="border-b border-white/10 px-5 py-4 font-bold" key={heading}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-charcoal/85">
              {integrations.map((integration) => (
                <tr className="border-b border-white/10 last:border-b-0" key={integration.title}>
                  <td className="px-5 py-5 font-bold text-cream">{integration.title}</td>
                  <td className="px-5 py-5 text-sm leading-6 text-stone-300">{integration.target}</td>
                  <td className="px-5 py-5 text-sm text-stone-300">{integration.source}</td>
                  <td className="px-5 py-5">
                    <Badge>{integration.difficulty}</Badge>
                  </td>
                  <td className="px-5 py-5 text-sm leading-6 text-stone-300">{integration.benefit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pb-12">
        <Card className="border-orange-400/35 bg-orange-500/[0.06]">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <Badge>One platform, three paths</Badge>
              <h2 className="mt-4 text-3xl font-bold text-cream">
                Integrate what exists and support only what is missing.
              </h2>
              <p className="mt-3 max-w-3xl leading-7 text-stone-300">
                Every partner receives customer acquisition, Muslim audience
                reach, and ecosystem visibility. Operational tooling depends on
                the restaurant&apos;s actual digital maturity.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/for-restaurants/success-demo">View success demo</Button>
              <Button href="/onboarding/restaurant" variant="secondary">
                Start onboarding
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </Layout>
  );
}

function FlowMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-stone-950/55 p-4">
      <p className="text-xs text-stone-400">{label}</p>
      <p className="mt-2 text-sm font-bold leading-6 text-cream">{value}</p>
    </div>
  );
}
