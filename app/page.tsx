import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getCategories, getRestaurants } from "@/lib/restaurants";

const waitStats = [
  { label: "Live queue", value: "12" },
  { label: "Seats open", value: "5" },
  { label: "Reserve next", value: "8:15 PM" },
];

const features = [
  {
    title: "Halal discovery in Japan",
    description:
      "Help Muslim residents and tourists find halal-friendly restaurants with menu previews and live context.",
  },
  {
    title: "Live operational visibility",
    description:
      "See queue length, seat availability, and table movement before leaving home or the hotel.",
  },
  {
    title: "AI wait-time prediction",
    description:
      "Use queue length, time patterns, and seating capacity to predict how long you will wait on arrival.",
  },
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categories, restaurants] = await Promise.all([
    getCategories(),
    getRestaurants(),
  ]);

  return (
    <Layout>
      <section className="grid min-h-[calc(100vh-5rem)] items-center gap-12 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div className="max-w-2xl">
          <Badge>Halal queue intelligence in Japan</Badge>
          <h1 className="mt-6 text-5xl font-bold tracking-normal text-cream sm:text-6xl lg:text-7xl">
            QueueFlow
          </h1>
          <p className="mt-5 text-2xl font-semibold text-orange-300 sm:text-3xl">
            Intelligent halal restaurant queue management
          </p>
          <p className="mt-6 max-w-xl text-base leading-8 text-stone-300 sm:text-lg">
            QueueFlow helps Muslim residents and tourists in Japan discover
            halal restaurants, see live queue visibility, check seat
            availability, reserve tables, join virtual queues, and use AI
            wait-time prediction before they leave.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/restaurants">Find halal restaurants</Button>
            <Button href="/live-queues" variant="secondary">
              View live queue data
            </Button>
          </div>
        </div>

        <Card className="shadow-glow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-stone-400">
                Live halal dining signal
              </p>
              <h2 className="mt-1 text-2xl font-bold text-cream">
                Saffron Lane Grill
              </h2>
            </div>
            <Badge tone="live">Live</Badge>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {waitStats.map((stat) => (
              <div
                className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                key={stat.label}
              >
                <p className="text-sm text-stone-400">{stat.label}</p>
                <p className="mt-2 text-2xl font-bold text-cream">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            {["Mixed Grill Platter", "Harissa Chicken Bowl", "Rose Milk Cake"].map(
              (item, index) => (
                <div
                  className="flex items-center justify-between rounded-lg bg-stone-950/55 p-4"
                  key={item}
                >
                  <div>
                    <p className="font-semibold text-cream">{item}</p>
                    <p className="mt-1 text-sm text-stone-400">
                      Halal menu preview
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/15 text-sm font-bold text-orange-300">
                    {index + 1}
                  </span>
                </div>
              ),
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 pb-12 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title}>
            <h3 className="text-xl font-bold text-cream">{feature.title}</h3>
            <p className="mt-3 leading-7 text-stone-300">{feature.description}</p>
          </Card>
        ))}
      </section>

      <section className="pb-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-cream">
              Halal restaurant categories
            </h2>
            <p className="mt-2 text-stone-300">
              Browse by cuisine, occasion, and halal-friendly dining needs
              across Japan.
            </p>
          </div>
          <Link
            className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
            href="/categories"
          >
            Browse categories
          </Link>
        </div>
        <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Link
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-stone-200"
              href={`/categories?category=${encodeURIComponent(category)}`}
              key={category}
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 pb-12 md:grid-cols-3">
        {restaurants.slice(0, 3).map((restaurant) => (
          <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
        ))}
      </section>
    </Layout>
  );
}
