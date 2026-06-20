import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import { StaffShell } from "@/components/staff/StaffShell";
import {
  getStaffAnalytics,
  getStaffBranchContext,
  getStaffOverview,
} from "@/lib/restaurants";

export const metadata = {
  title: "Staff Insights | QueueFlow",
  description: "Branch-scoped demand, wait-time, and operational insights.",
};

export const dynamic = "force-dynamic";

type StaffInsightsPageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

const benefits = [
  {
    title: "Reduce queue abandonment",
    description:
      "Give customers live queue visibility and predicted wait times before they travel or leave the line.",
  },
  {
    title: "Improve table turnover",
    description:
      "Use table status and payment-related turnover signals to expose available seats sooner.",
  },
  {
    title: "Manage reservations",
    description:
      "Track pending bookings, confirm requests, and assign tables within the selected branch.",
  },
  {
    title: "Keep menus current",
    description:
      "Update menu details and mark unavailable items before customers make a dining decision.",
  },
];

export default async function StaffInsightsPage({
  searchParams,
}: StaffInsightsPageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const [analytics, overview] = await Promise.all([
    getStaffAnalytics(branchContext.selectedBranchId),
    getStaffOverview(branchContext.selectedBranchId),
  ]);

  return (
    <StaffShell branchContext={branchContext}>
      <section className="pb-8">
        <Badge>Demand and wait-time insights</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream">
          {branchContext.selectedBranchName} insights
        </h1>
        <p className="mt-4 max-w-3xl leading-8 text-stone-300">
          Monitor the operational signals that influence customer demand,
          wait-time expectations, table turnover, and reservation planning.
        </p>
      </section>

      <StaffIntegrationBanner branchContext={branchContext} focus="insights" />

      <section className="grid gap-4 pb-10 md:grid-cols-2 xl:grid-cols-4">
        <InsightMetric label="Queue groups today" value={`${analytics.dailyQueueCount}`} />
        <InsightMetric label="Average wait" value={`${analytics.averageWaitMinutes} min`} />
        <InsightMetric label="Reservations today" value={`${analytics.reservationCount}`} />
        <InsightMetric label="Peak demand" value={analytics.peakHour} />
      </section>

      <section className="grid gap-5 pb-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <Badge>Dining room signal</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            Capacity and turnover snapshot
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Signal label="Available seats" value={`${overview.availableSeats}`} />
            <Signal label="Occupancy" value={`${overview.occupancyPercentage}%`} />
            <Signal label="Waiting groups" value={`${overview.waitingGroups}`} />
            <Signal label="Bookings today" value={`${overview.reservationsToday}`} />
          </div>
        </Card>

        <Card>
          <Badge>Restaurant outcomes</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            What QueueFlow helps improve
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div
                className="rounded-lg border border-white/10 bg-stone-950/55 p-4"
                key={benefit.title}
              >
                <h3 className="font-bold text-cream">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-400">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="pb-12">
        <Card>
          <Badge>Historical data foundation</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            Better inputs create better wait-time insights
          </h2>
          <p className="mt-3 max-w-4xl leading-7 text-stone-300">
            Queue joins, calls, seating events, cancellations, reservations,
            table turnover, and menu availability changes are stored as
            branch-scoped operational events. These records support reporting
            today and future prediction improvements without changing the
            restaurant&apos;s customer-facing experience.
          </p>
        </Card>
      </section>
    </StaffShell>
  );
}

function InsightMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
    </Card>
  );
}

function Signal({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-stone-950/55 p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-orange-300">{value}</p>
    </div>
  );
}
