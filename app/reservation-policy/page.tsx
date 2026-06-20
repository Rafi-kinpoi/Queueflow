import { LegalPage } from "@/components/LegalPage";

export const metadata = {
  title: "Reservation Policy | QueueFlow",
};

export default function ReservationPolicyPage() {
  return (
    <LegalPage
      badge="Reservations"
      intro="QueueFlow helps customers request reservations and helps restaurants manage table availability."
      sections={[
        {
          title: "Reservation status",
          body: "Reservations may be pending, confirmed, cancelled, or completed. A pending reservation is not guaranteed until the restaurant confirms it.",
        },
        {
          title: "Restaurant responsibility",
          body: "Restaurants are responsible for confirming availability, assigning tables, and keeping booking information accurate for customers.",
        },
        {
          title: "Queue and wait estimates",
          body: "Live queue and predicted wait-time values are estimates based on operational data such as queue length, seating capacity, and arrival time.",
        },
      ]}
      title="Reservation Policy"
    />
  );
}
