import Link from "next/link";
import { notFound } from "next/navigation";
import { updateQueueStatusAction } from "@/app/queue/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { EstimatedCallTimeCard } from "@/components/queue/EstimatedCallTimeCard";
import { QueueArrivalAlertCard } from "@/components/queue/QueueArrivalAlertCard";
import { QueuePositionBadge } from "@/components/queue/QueuePositionBadge";
import { QueueStatus } from "@/components/queue/QueueStatus";
import { requireRole } from "@/lib/auth/server";
import {
  calculateQueueArrivalAlert,
  getMockTravelTimeMinutes,
} from "@/lib/queue-timing";
import { getCustomerQueueDashboard } from "@/lib/restaurants";

type QueueDashboardPageProps = {
  params: Promise<{
    entryId: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: QueueDashboardPageProps) {
  const { entryId } = await params;
  const dashboard = await getCustomerQueueDashboard(entryId);

  return {
    title: dashboard
      ? `Queue for ${dashboard.restaurantName} | QueueFlow`
      : "Queue | QueueFlow",
    description: "Track your live virtual queue position.",
  };
}

export default async function QueueDashboardPage({
  params,
}: QueueDashboardPageProps) {
  await requireRole(["customer"]);
  const { entryId } = await params;
  const dashboard = await getCustomerQueueDashboard(entryId);

  if (!dashboard) {
    notFound();
  }
  const travelTimeMinutes = getMockTravelTimeMinutes(dashboard.restaurantSlug);
  const isActiveQueue =
    dashboard.status === "waiting" || dashboard.status === "called";
  const arrivalAlert = isActiveQueue
    ? calculateQueueArrivalAlert({
        queuePosition: dashboard.queuePosition,
        quotedWaitMinutes: dashboard.quotedWaitMinutes,
        status: dashboard.status,
        travelTimeMinutes,
      })
    : null;

  return (
    <Layout>
      <section className="py-8 sm:py-12">
        <Link
          className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
          href={`/restaurants/${dashboard.restaurantSlug}`}
        >
          Back to restaurant
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <Card className="shadow-glow">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Badge>Customer queue dashboard</Badge>
                <h1 className="mt-4 text-4xl font-bold text-cream sm:text-5xl">
                  {dashboard.restaurantName}
                </h1>
                <p className="mt-3 text-lg text-stone-300">
                  {dashboard.guestName}, party of {dashboard.partySize}
                </p>
              </div>
              <QueuePositionBadge position={dashboard.queuePosition} />
            </div>

            <div className="mt-8">
              <QueueStatus status={dashboard.status} />
            </div>
          </Card>

          <EstimatedCallTimeCard
            estimatedCallTimeLabel={dashboard.estimatedCallTimeLabel}
            quotedWaitMinutes={dashboard.quotedWaitMinutes}
          />
        </div>
      </section>

      {arrivalAlert ? (
        <section className="pb-8">
          <QueueArrivalAlertCard
            alert={arrivalAlert}
            travelTimeMinutes={travelTimeMinutes}
          />
        </section>
      ) : null}

      <section className="grid gap-5 pb-12 md:grid-cols-2 xl:grid-cols-5">
        <StatusMetric label="Live position" value={displayPosition(dashboard.queuePosition)} />
        <StatusMetric label="Parties ahead" value={`${dashboard.partiesAhead}`} />
        <StatusMetric label="Estimated call" value={dashboard.estimatedCallTimeLabel} />
        <StatusMetric label="Travel time" value={`${travelTimeMinutes} min`} />
        <StatusMetric
          label="Recommended action"
          value={arrivalAlert?.action ?? "Queue closed"}
        />
      </section>

      <section className="pb-12">
        <Card>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-stone-400">Queue actions</p>
              <h2 className="mt-1 text-2xl font-bold text-cream">
                Manage this queue entry
              </h2>
            </div>
            <QueueActions entryId={dashboard.entryId} status={dashboard.status} />
          </div>
        </Card>
      </section>
    </Layout>
  );
}

function QueueActions({
  entryId,
  status,
}: {
  entryId: string;
  status: "waiting" | "called" | "seated" | "cancelled" | "no_show";
}) {
  if (status === "seated" || status === "cancelled" || status === "no_show") {
    return (
      <p className="text-sm font-semibold text-stone-400">
        This entry is closed.
      </p>
    );
  }

  const actions =
    status === "waiting" || status === "called"
      ? [{ label: "Cancel Queue", value: "cancelled", variant: "secondary" as const }]
      : [];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {actions.map((action) => (
        <form action={updateQueueStatusAction} key={action.value}>
          <input name="entryId" type="hidden" value={entryId} />
          <input name="status" type="hidden" value={action.value} />
          <Button className="w-full" variant={action.variant}>
            {action.label}
          </Button>
        </form>
      ))}
    </div>
  );
}

function StatusMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
    </Card>
  );
}

function displayPosition(position: number) {
  return position > 0 ? `#${position}` : "Closed";
}
