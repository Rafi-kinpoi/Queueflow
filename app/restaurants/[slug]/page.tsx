import Link from "next/link";
import { notFound } from "next/navigation";
import { joinQueueAction } from "@/app/queue/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { BestTimeToVisitSection } from "@/components/predictions/BestTimeToVisitSection";
import { CrowdForecastWidget } from "@/components/predictions/CrowdForecastWidget";
import { SmartPredictionCard } from "@/components/predictions/SmartPredictionCard";
import { SmartQueueAdviceCard } from "@/components/queue/SmartQueueAdviceCard";
import {
  calculateSmartQueueAdvice,
  getMockTravelTimeMinutes,
} from "@/lib/queue-timing";
import { getRestaurantBySlug } from "@/lib/restaurants";

type RestaurantDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const aiPredictionInputs = [
  "Time of day",
  "Day of week",
  "Queue length",
  "Seating capacity",
];

const dataSources = [
  "Staff dashboard manual queue input",
  "POS system integration future",
  "Historical queue logs",
  "Seating capacity",
  "User arrival time",
];

const differentiators = [
  {
    title: "Competitors show listings and reviews",
    description:
      "Most restaurant apps help diners choose a place, but they do not explain what is happening inside the dining room right now.",
  },
  {
    title: "QueueFlow shows live operational data",
    description:
      "QueueFlow combines live queue length, seat availability, virtual queue joining, reservations, and predicted wait times.",
  },
];

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: RestaurantDetailsPageProps) {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  return {
    title: restaurant ? `${restaurant.name} | QueueFlow` : "Restaurant | QueueFlow",
    description:
      restaurant?.description ??
      "Discover halal restaurants in Japan with QueueFlow.",
  };
}

export default async function RestaurantDetailsPage({
  params,
}: RestaurantDetailsPageProps) {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }
  const smartQueueAdvice = calculateSmartQueueAdvice({
    estimatedWaitMinutes: restaurant.smartPrediction.currentWaitMinutes,
    travelTimeMinutes: getMockTravelTimeMinutes(restaurant.slug),
    queuePosition: restaurant.queueLength + 1,
    queueLength: restaurant.queueLength,
    seatingPace: restaurant.queueSummary.seatingPace,
  });

  return (
    <Layout>
      <section className="py-8 sm:py-12">
        <Link
          className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
          href="/restaurants"
        >
          Back to restaurants
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div
              className="min-h-80 rounded-lg border border-white/10 bg-cover bg-center shadow-glow"
              style={{ backgroundImage: `url(${restaurant.heroImage})` }}
            />
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge tone="live">Halal</Badge>
              <Badge>{restaurant.cuisine}</Badge>
              {restaurant.queueflowVerified ? (
                <Badge tone="live">QueueFlow Verified</Badge>
              ) : null}
              {restaurant.sponsored ? <Badge>Sponsored</Badge> : null}
            </div>
            <div className="mt-5">
              <Badge>Overview</Badge>
            </div>
            <h1 className="mt-5 text-4xl font-bold text-cream sm:text-6xl">
              {restaurant.name}
            </h1>
            <p className="mt-4 text-lg leading-8 text-stone-300">
              {restaurant.description} QueueFlow adds live queue visibility,
              seat availability, reservation, virtual queue joining, and AI
              wait-time prediction for halal dining in Japan.
            </p>
          </div>

          <Card className="h-fit">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Badge>Queue information</Badge>
                <p className="mt-3 text-sm text-stone-400">
                  Live queue information
                </p>
                <h2 className="mt-1 text-2xl font-bold text-cream">
                  {restaurant.neighborhood}
                </h2>
              </div>
              <Badge tone="live">Updated {restaurant.queueSummary.lastUpdated}</Badge>
            </div>

            <div className="mt-6 rounded-lg border border-orange-400/25 bg-orange-500/10 p-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-orange-200">
                    Current wait
                  </p>
                  <p className="mt-2 text-5xl font-bold text-cream">
                    {restaurant.waitTime}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-stone-300">Parties waiting</p>
                  <p className="mt-1 text-3xl font-bold text-orange-300">
                    {restaurant.queueSummary.partiesWaiting}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <QueueFact
                  label="Average party"
                  value={`${restaurant.queueSummary.averagePartySize} guests`}
                />
                <QueueFact
                  label="Seating pace"
                  value={restaurant.queueSummary.seatingPace}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <StatusTile label="Seats open" value={`${restaurant.seatsAvailable}`} />
              <StatusTile label="Next table" value={restaurant.nextReservation} />
              <StatusTile
                label="Indoor"
                value={`${restaurant.seatSummary.indoor}`}
              />
              <StatusTile label="Patio + bar" value={`${restaurant.seatSummary.patio + restaurant.seatSummary.bar}`} />
            </div>

            <div className="mt-6">
              <SmartQueueAdviceCard advice={smartQueueAdvice} />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <form action={joinQueueAction}>
                <input name="branchSlug" type="hidden" value={restaurant.slug} />
                <input name="guestName" type="hidden" value="QueueFlow Guest" />
                <input name="partySize" type="hidden" value="2" />
                <Button className="w-full">Join Virtual Queue</Button>
              </form>
              <Button
                href={`/restaurants/${restaurant.slug}/reserve`}
                variant="secondary"
              >
                Reserve Table
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-5 pb-12 lg:grid-cols-[0.9fr_1.1fr]">
        <SmartPredictionCard prediction={restaurant.smartPrediction} />
        <div className="grid gap-5">
          <CrowdForecastWidget forecast={restaurant.smartPrediction.forecast} />
          <BestTimeToVisitSection prediction={restaurant.smartPrediction} />
        </div>
      </section>

      <section className="grid gap-5 pb-12 lg:grid-cols-[1fr_1fr]">
        <Card className="shadow-glow">
          <Badge>AI prediction model</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            Linear Regression wait-time estimate
          </h2>
          <p className="mt-3 leading-7 text-stone-300">
            QueueFlow uses a lightweight Linear Regression model to estimate
            the predicted wait time in minutes from live restaurant conditions.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {aiPredictionInputs.map((input) => (
              <div
                className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                key={input}
              >
                <p className="text-sm font-semibold text-stone-300">{input}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg border border-orange-400/25 bg-orange-500/10 p-5">
            <p className="text-sm font-semibold text-orange-200">Output</p>
            <p className="mt-2 text-2xl font-bold text-cream">
              If you leave now, estimated wait:{" "}
              {restaurant.smartPrediction.predictedWaitMinutes} mins
            </p>
          </div>
        </Card>

        <Card>
          <Badge>Data sources</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            What powers the prediction
          </h2>
          <div className="mt-5 space-y-3">
            {dataSources.map((source) => (
              <div
                className="flex items-center justify-between rounded-lg bg-stone-950/55 p-4"
                key={source}
              >
                <p className="font-semibold text-stone-200">{source}</p>
                <span className="h-2.5 w-2.5 rounded-full bg-orange-300" />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="pb-12">
        <Card>
          <Badge>Why QueueFlow is different</Badge>
          <h2 className="mt-4 text-2xl font-bold text-cream">
            Beyond listings: live operational intelligence
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {differentiators.map((item) => (
              <div
                className="rounded-lg border border-white/10 bg-white/[0.04] p-5"
                key={item.title}
              >
                <h3 className="text-lg font-bold text-cream">{item.title}</h3>
                <p className="mt-3 leading-7 text-stone-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="pb-12">
        <Badge>Seat availability</Badge>
        <h2 className="mt-4 text-2xl font-bold text-cream">
          Live dining room availability
        </h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-stone-400">Available seats</p>
                <h3 className="mt-1 text-2xl font-bold text-cream">
                  {restaurant.seatsAvailable} seats ready now
                </h3>
              </div>
              <p className="text-lg font-bold text-orange-300">
                {restaurant.rating.toFixed(1)}
              </p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <SeatTile label="Indoor" value={restaurant.seatSummary.indoor} />
              <SeatTile label="Patio" value={restaurant.seatSummary.patio} />
              <SeatTile label="Bar" value={restaurant.seatSummary.bar} />
            </div>
          </Card>

          <Card>
            <p className="text-sm text-stone-400">Table status</p>
            <h3 className="mt-1 text-2xl font-bold text-cream">
              Dining room snapshot
            </h3>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {restaurant.tableStatus.map((status) => (
                <div
                  className="flex items-center justify-between rounded-lg bg-stone-950/55 p-4"
                  key={status.label}
                >
                  <p className="font-semibold text-stone-200">{status.label}</p>
                  <p className="text-2xl font-bold text-orange-300">
                    {status.count}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="pb-12">
        <Card className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Badge>Reservation</Badge>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Plan your table at {restaurant.name}
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-stone-300">
              Choose a date, time, and party size. Current availability shows{" "}
              {restaurant.seatsAvailable} open seats, with the next reservation
              window at {restaurant.nextReservation}.
            </p>
          </div>
          <Button
            className="w-full shrink-0 sm:w-auto"
            href={`/restaurants/${restaurant.slug}/reserve`}
            variant="secondary"
          >
            Reserve Table
          </Button>
        </Card>
      </section>

      <section className="pb-12">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-cream">
              Complete Menu
            </h2>
            <p className="mt-2 text-stone-300">
              Full restaurant-specific menu with recommended items highlighted.
            </p>
          </div>
          <Badge>Full menu</Badge>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {restaurant.menu.map((item) => (
            <Card className="overflow-hidden p-0" key={item.name}>
              <div
                className="h-40 bg-cover bg-center"
                style={{ backgroundImage: `url(${item.image})` }}
              />
              <div className="p-5">
                <div className="mb-4 flex flex-wrap gap-2">
                  <Badge>{item.type}</Badge>
                  {item.popular ? <Badge tone="live">Recommended</Badge> : null}
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-cream">{item.name}</h3>
                    {item.popular ? (
                      <p className="mt-1 text-sm font-semibold text-orange-300">
                        Popular tonight
                      </p>
                    ) : null}
                  </div>
                  <p className="font-bold text-orange-300">{item.price}</p>
                </div>
                <p className="mt-3 leading-7 text-stone-300">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </Layout>
  );
}

function QueueFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-stone-950/45 p-3">
      <p className="text-stone-400">{label}</p>
      <p className="mt-1 font-bold text-cream">{value}</p>
    </div>
  );
}

function SeatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-center">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-cream">{value}</p>
    </div>
  );
}

function StatusTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-cream">{value}</p>
    </div>
  );
}
