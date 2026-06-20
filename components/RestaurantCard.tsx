import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { SmartPredictionCard } from "@/components/predictions/SmartPredictionCard";
import type { Restaurant } from "@/lib/restaurants";

type RestaurantCardProps = {
  restaurant: Restaurant;
};

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden p-0">
      <div
        className="h-48 bg-cover bg-center"
        style={{ backgroundImage: `url(${restaurant.heroImage})` }}
      />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {restaurant.halal ? <Badge tone="live">Halal</Badge> : null}
          <Badge tone="live">Live queue</Badge>
          {restaurant.queueflowVerified ? (
            <Badge tone="live">QueueFlow Verified</Badge>
          ) : null}
          {restaurant.sponsored ? <Badge>Sponsored</Badge> : null}
        </div>
        <h2 className="mt-4 text-2xl font-bold text-cream">{restaurant.name}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-orange-300">
          <span>{restaurant.rating.toFixed(1)} rating</span>
          <span>{restaurant.cuisine}</span>
          <span>{restaurant.neighborhood}, Tokyo</span>
        </div>
        <p className="mt-4 flex-1 leading-7 text-stone-300">
          {restaurant.description}
        </p>
        <div className="mt-5 grid grid-cols-3 gap-2 text-sm">
          <div className="rounded-lg bg-stone-950/55 p-3">
            <p className="text-stone-400">Queue size</p>
            <p className="mt-1 font-bold text-cream">{restaurant.queueLength} groups</p>
          </div>
          <div className="rounded-lg bg-stone-950/55 p-3">
            <p className="text-stone-400">Wait</p>
            <p className="mt-1 font-bold text-cream">{restaurant.waitTime}</p>
          </div>
          <div className="rounded-lg bg-stone-950/55 p-3">
            <p className="text-stone-400">Available</p>
            <p className="mt-1 font-bold text-cream">
              {restaurant.seatsAvailable} seats
            </p>
          </div>
        </div>
        <SmartPredictionCard compact prediction={restaurant.smartPrediction} />
        <Link
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-orange-500 px-5 text-sm font-bold text-stone-950 transition hover:bg-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2 focus:ring-offset-coal"
          href={`/restaurants/${restaurant.slug}`}
        >
          View live queue data
        </Link>
      </div>
    </Card>
  );
}
