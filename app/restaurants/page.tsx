import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage() {
  const restaurants = await getRestaurants();

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Halal restaurant discovery in Japan</Badge>
        <div className="mt-5 max-w-3xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            Find halal restaurants with live queue and seat visibility.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Built for Muslim residents and tourists in Japan, QueueFlow shows
            halal restaurant listings, live queue length, available seats,
            reservations, virtual queue joining, and AI predicted wait times in
            one place.
          </p>
        </div>
      </section>

      <section className="grid gap-5 pb-12 md:grid-cols-2 xl:grid-cols-3">
        {restaurants.map((restaurant) => (
          <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
        ))}
      </section>
    </Layout>
  );
}
