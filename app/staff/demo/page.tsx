import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { StaffInteractiveDemo } from "@/components/staff-demo/StaffInteractiveDemo";

export const metadata = {
  title: "Interactive Staff Demo | QueueFlow",
  description:
    "Run a complete restaurant staff workflow and see QueueFlow update in real time.",
};

export default function StaffDemoPage() {
  return (
    <Layout>
      <section className="py-8 sm:py-12">
        <Badge>Restaurant staff interactive demo</Badge>
        <div className="mt-5 max-w-4xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            Operate Sakura Sushi Halal in real time.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Act as restaurant staff and watch every queue, table, reservation,
            menu, prediction, and customer-facing signal update immediately.
            This presentation simulator uses mock data only.
          </p>
        </div>
      </section>

      <section className="pb-12">
        <StaffInteractiveDemo />
      </section>
    </Layout>
  );
}
