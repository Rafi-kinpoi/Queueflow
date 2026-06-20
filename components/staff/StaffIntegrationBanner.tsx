import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import type { StaffBranchContext } from "@/lib/restaurants";

type StaffIntegrationBannerProps = {
  branchContext: StaffBranchContext;
  focus: "overview" | "queue" | "reservations" | "tables" | "menu" | "insights";
};

const integrationCopy = {
  fully_integrated: {
    label: "Category 1 partner",
    title: "Fully Integrated Partner",
    descriptions: {
      overview: "QueueFlow connects this restaurant to halal diners while integrating with its existing digital operations.",
      queue: "QueueFlow imports customer-facing queue and wait information from the restaurant's existing system.",
      reservations: "QueueFlow shows attributable customer demand without replacing the restaurant's reservation platform.",
      tables: "Existing operational systems remain the source of truth for table and seat data.",
      menu: "Menu visibility supports customer discovery while restaurant systems remain authoritative.",
      insights: "QueueFlow reports attributable customer flow, queue, reservation, and wait-time signals.",
    },
  },
  partially_digital: {
    label: "Category 2 partner",
    title: "Partially Digital Partner",
    descriptions: {
      overview: "QueueFlow fills selected customer-facing gaps while preserving the restaurant's existing systems.",
      queue: "Queue visibility can be added when the existing POS or reservation setup does not expose it.",
      reservations: "Reservation visibility complements the restaurant's current booking workflow.",
      tables: "Table availability can use POS signals or lightweight staff updates where needed.",
      menu: "Menu visibility and availability can be maintained when existing systems do not publish it.",
      insights: "QueueFlow reports only operational data available from connected or staff-updated sources.",
    },
  },
  traditional: {
    label: "Category 3 partner",
    title: "Traditional Partner",
    descriptions: {
      overview: "QueueFlow provides digital onboarding and basic tools so this restaurant can join the halal dining ecosystem.",
      queue: "Staff can digitize a paper or walk-in queue and publish customer-facing wait visibility.",
      reservations: "Staff can move phone or paper reservations into a basic digital workflow.",
      tables: "Lightweight table updates support seat availability without requiring a full restaurant system.",
      menu: "Staff can publish and update a customer-facing menu.",
      insights: "Manual updates create basic queue, reservation, wait-time, party-size, and customer-flow metrics.",
    },
  },
} as const;

export function StaffIntegrationBanner({
  branchContext,
  focus,
}: StaffIntegrationBannerProps) {
  const integration = integrationCopy[branchContext.selectedPartnerCategory];

  return (
    <Card className="mb-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <Badge>{integration.label}</Badge>
          <h2 className="mt-4 text-xl font-bold text-cream">{integration.title}</h2>
          <p className="mt-2 max-w-3xl leading-7 text-stone-300">
            {integration.descriptions[focus]}
          </p>
        </div>
        {branchContext.selectedIntegrationProvider ? (
          <div className="rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3">
            <p className="text-xs font-semibold text-stone-400">Current provider</p>
            <p className="mt-1 font-bold text-orange-300">
              {branchContext.selectedIntegrationProvider}
            </p>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
