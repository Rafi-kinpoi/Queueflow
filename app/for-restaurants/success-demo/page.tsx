import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { RestaurantSuccessDemo } from "@/components/restaurant-demo/RestaurantSuccessDemo";

export const metadata = {
  title: "Restaurant Success Demo | QueueFlow",
  description:
    "A realistic busy-day restaurant performance simulation for QueueFlow.",
};

export default function RestaurantSuccessDemoPage() {
  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Restaurant success demo</Badge>
        <div className="mt-5 max-w-4xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            See the business impact of a QueueFlow operating day.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Explore a realistic mock dashboard built for restaurant owners,
            investors, and hackathon judges. Every number is simulated and
            designed to demonstrate measurable restaurant outcomes.
          </p>
        </div>
      </section>

      <section className="pb-12">
        <RestaurantSuccessDemo />
      </section>
    </Layout>
  );
}
