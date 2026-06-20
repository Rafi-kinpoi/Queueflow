import { LegalPage } from "@/components/LegalPage";

export const metadata = {
  title: "Data Policy | QueueFlow",
};

export default function DataPolicyPage() {
  return (
    <LegalPage
      badge="Data policy"
      intro="QueueFlow uses operational restaurant data to power live visibility and future prediction features."
      sections={[
        {
          title: "Operational data",
          body: "QueueFlow may store queue length, queue events, reservation events, table changes, menu availability changes, seating capacity, arrival time, and historical activity logs.",
        },
        {
          title: "Aggregated improvement",
          body: "Historical data may be aggregated to improve wait-time and demand prediction while reducing reliance on manual estimates.",
        },
        {
          title: "Future integrations",
          body: "POS system integration is planned for the future. Until then, restaurants can enter queue, seating, and availability data manually through the staff dashboard.",
        },
      ]}
      title="Data Policy"
    />
  );
}
