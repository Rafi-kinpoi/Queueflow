import Link from "next/link";
import { notFound } from "next/navigation";
import { createReservationAction } from "@/app/reservations/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { requireRole } from "@/lib/auth/server";
import { getRestaurantBySlug } from "@/lib/restaurants";

type ReservePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ReservePageProps) {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  return {
    title: restaurant
      ? `Reserve at ${restaurant.name} | QueueFlow`
      : "Reserve Table | QueueFlow",
    description: "Reserve a restaurant table with QueueFlow.",
  };
}

export default async function ReservePage({ params }: ReservePageProps) {
  await requireRole(["customer"]);
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }

  return (
    <Layout>
      <section className="grid gap-8 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-12">
        <div>
          <Link
            className="text-sm font-semibold text-orange-300 transition hover:text-orange-200"
            href={`/restaurants/${restaurant.slug}`}
          >
            Back to restaurant
          </Link>
          <div
            className="mt-6 min-h-80 rounded-lg border border-white/10 bg-cover bg-center shadow-glow"
            style={{ backgroundImage: `url(${restaurant.heroImage})` }}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>Reserve table</Badge>
            <Badge tone="live">{restaurant.seatsAvailable} seats open</Badge>
          </div>
          <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
            {restaurant.name}
          </h1>
          <p className="mt-4 leading-8 text-stone-300">
            Choose your date, time, and party size. Your reservation starts as
            pending so the restaurant can confirm the table assignment.
          </p>
        </div>

        <Card className="h-fit">
          <form action={createReservationAction} className="space-y-5">
            <input name="branchSlug" type="hidden" value={restaurant.slug} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  className={inputClassName}
                  defaultValue="QueueFlow Guest"
                  name="guestName"
                  required
                  type="text"
                />
              </Field>
              <Field label="Phone">
                <input
                  className={inputClassName}
                  name="guestPhone"
                  placeholder="+1 555-0123"
                  type="tel"
                />
              </Field>
            </div>

            <Field label="Email">
              <input
                className={inputClassName}
                name="guestEmail"
                placeholder="guest@example.com"
                type="email"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Date">
                <input
                  className={inputClassName}
                  defaultValue="2026-06-13"
                  min="2026-06-12"
                  name="date"
                  required
                  type="date"
                />
              </Field>
              <Field label="Time">
                <select className={inputClassName} defaultValue="19:30" name="time">
                  {["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"].map(
                    (time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Party size">
                <select className={inputClassName} defaultValue="2" name="partySize">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Notes">
              <textarea
                className={`${inputClassName} min-h-28 resize-none`}
                name="notes"
                placeholder="Window table, stroller space, anniversary dinner..."
              />
            </Field>

            <Button className="w-full">Submit reservation</Button>
          </form>
        </Card>
      </section>
    </Layout>
  );
}

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none transition placeholder:text-stone-500 focus:border-orange-300 focus:ring-2 focus:ring-orange-300/25";

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-stone-300">{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}
