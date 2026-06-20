import { LegalPage } from "@/components/LegalPage";

export const metadata = {
  title: "Privacy | QueueFlow",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      badge="Privacy"
      intro="QueueFlow is a pilot-stage platform for halal restaurant discovery, live queues, reservations, and operational wait-time insights."
      sections={[
        {
          title: "What we store",
          body: "QueueFlow stores account details, queue entries, reservation details, branch memberships, and restaurant operational data such as table status, queue length, seating capacity, and activity logs.",
        },
        {
          title: "What we do not store",
          body: "QueueFlow does not store sensitive payment credentials. Payment and POS integrations are planned as future systems and should use dedicated providers.",
        },
        {
          title: "How data may be used",
          body: "Operational data may be used in aggregated form to improve wait-time estimates, demand prediction, product reliability, and restaurant reporting.",
        },
      ]}
      title="Privacy Policy"
    />
  );
}
