import { LegalPage } from "@/components/LegalPage";

export const metadata = {
  title: "Terms | QueueFlow",
};

export default function TermsPage() {
  return (
    <LegalPage
      badge="Terms"
      intro="These starter terms describe QueueFlow's intended pilot use and should be reviewed by counsel before public launch."
      sections={[
        {
          title: "Restaurant information",
          body: "Restaurants are responsible for the accuracy of menus, hours, halal certification information, queue updates, table availability, and reservation decisions shown through QueueFlow.",
        },
        {
          title: "Customer use",
          body: "Customers should treat wait times, queue positions, and seat availability as live estimates that can change as restaurant operations change.",
        },
        {
          title: "Pilot-stage service",
          body: "QueueFlow is preparing for real restaurant pilots. Features may change as integrations, notifications, analytics, and operational workflows mature.",
        },
      ]}
      title="Terms of Service"
    />
  );
}
