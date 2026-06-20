import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live Queues | QueueFlow",
  description: "Restaurants with live queue and seat availability data.",
};

export default async function LiveQueuesPage() {
  const restaurants = await getRestaurants();
  const restaurantsWithQueues = restaurants
    .filter((restaurant) => restaurant.queueLength > 0 || restaurant.waitTime !== "0 min")
    .sort((first, second) => second.queueLength - first.queueLength);

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge tone="live">Live queue data</Badge>
        <div className="mt-5 max-w-3xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            See halal restaurants with active queue visibility.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Compare live queue length, current wait, seat availability, and AI
            wait-time prediction before choosing where to go.
          </p>
        </div>
      </section>

      {restaurantsWithQueues.length > 0 ? (
        <section className="grid gap-5 pb-12 md:grid-cols-2 xl:grid-cols-3">
          {restaurantsWithQueues.map((restaurant) => (
            <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
          ))}
        </section>
      ) : (
        <section className="pb-12">
          <Card>
            <h2 className="text-2xl font-bold text-cream">
              No active queues right now
            </h2>
            <p className="mt-3 leading-7 text-stone-300">
              QueueFlow will show restaurants here as staff publish live queue
              and seating updates.
            </p>
          </Card>
        </section>
      )}
    </Layout>
  );
}
