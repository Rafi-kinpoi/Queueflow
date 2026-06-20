import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getRestaurants } from "@/lib/restaurants";

const supportedCuisines = [
  "Ramen",
  "Sushi",
  "Indian",
  "Pakistani",
  "Bangladeshi",
  "Turkish",
  "Middle Eastern",
] as const;

type CategoriesPageProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories | QueueFlow",
  description: "Choose a halal restaurant category before viewing matches.",
};

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const [{ category: selectedCategory }, restaurants] = await Promise.all([
    searchParams,
    getRestaurants(),
  ]);
  const activeCategory = selectedCategory ? decodeURIComponent(selectedCategory) : "";
  const matchingRestaurants = activeCategory
    ? restaurants.filter((restaurant) =>
        restaurantMatchesCategory(restaurant, activeCategory),
      )
    : [];

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Choose your food type</Badge>
        <div className="mt-5 max-w-3xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            Choose a cuisine, then discover matching restaurants.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Categories are cuisine filters. Select Ramen, Sushi, Indian,
            Pakistani, Bangladeshi, Turkish, or Middle Eastern to view only
            matching Tokyo restaurants.
          </p>
        </div>
      </section>

      <section className="grid gap-4 pb-10 sm:grid-cols-2 lg:grid-cols-3">
        {supportedCuisines.map((category) => (
          <Link href={`/categories?category=${encodeURIComponent(category)}`} key={category}>
            <Card
              className={`h-full transition hover:border-orange-400/40 ${
                activeCategory === category ? "border-orange-400/50 bg-orange-500/10" : ""
              }`}
            >
              <Badge>Cuisine</Badge>
              <h2 className="mt-4 text-2xl font-bold text-cream">{category}</h2>
              <p className="mt-3 leading-7 text-stone-300">
                Select {category} to compare live queues, wait times, ratings,
                and available seats.
              </p>
            </Card>
          </Link>
        ))}
      </section>

      {activeCategory ? (
        <section className="pb-12">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-cream">
                {activeCategory} restaurants
              </h2>
              <p className="mt-2 text-stone-300">
                {matchingRestaurants.length} matching restaurant
                {matchingRestaurants.length === 1 ? "" : "s"} with live queue data.
              </p>
            </div>
            <Link
              className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
              href="/categories"
            >
              Clear selection
            </Link>
          </div>

          {matchingRestaurants.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {matchingRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <Card>
              <h3 className="text-xl font-bold text-cream">No matches yet</h3>
              <p className="mt-3 leading-7 text-stone-300">
                This category is ready for future restaurant onboarding, but no
                current pilot restaurant is tagged here.
              </p>
            </Card>
          )}
        </section>
      ) : null}
    </Layout>
  );
}

function restaurantMatchesCategory(
  restaurant: Awaited<ReturnType<typeof getRestaurants>>[number],
  category: string,
) {
  const normalized = category.toLowerCase();

  return (
    restaurant.categories.some((item) => item.toLowerCase() === normalized) ||
    restaurant.category.toLowerCase() === normalized ||
    restaurant.cuisine.toLowerCase() === normalized ||
    (normalized === "halal" && restaurant.halal)
  );
}
