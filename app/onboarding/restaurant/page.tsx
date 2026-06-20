import Link from "next/link";
import { onboardRestaurantAction } from "@/app/onboarding/restaurant/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";
import { requireRole } from "@/lib/auth/server";

export const metadata = {
  title: "Restaurant Onboarding | QueueFlow",
  description: "Create a QueueFlow restaurant workspace.",
};

export const dynamic = "force-dynamic";

export default async function RestaurantOnboardingPage() {
  await requireRole(["restaurant_owner", "admin"]);

  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>Restaurant owner onboarding</Badge>
        <div className="mt-5 max-w-3xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            Create your QueueFlow restaurant workspace.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            Choose how QueueFlow connects to your current operations, then add
            the first branch, dining room basics, menu, and staff.
          </p>
        </div>
      </section>

      <form action={onboardRestaurantAction} className="grid gap-5 pb-12">
        <Card>
          <SectionTitle kicker="Partnership model" title="How digital is your restaurant today?" />
          <p className="mt-3 max-w-3xl leading-7 text-stone-300">
            QueueFlow is a halal dining ecosystem and customer acquisition
            platform. It integrates with existing systems when they exist and
            offers selected operational tools only where a partner has gaps.
          </p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {integrationOptions.map((option) => (
              <label
                className="block cursor-pointer rounded-lg border border-white/10 bg-stone-950/55 p-5 transition hover:border-orange-400/35"
                key={option.value}
              >
                <div className="flex items-start gap-3">
                  <input
                    className="mt-1 h-4 w-4 accent-orange-500"
                    defaultChecked={option.value === "traditional"}
                    name="partnerCategory"
                    type="radio"
                    value={option.value}
                  />
                  <div>
                    <h3 className="font-bold text-cream">{option.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      {option.description}
                    </p>
                  </div>
                </div>
              </label>
            ))}
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Current queue or POS provider">
              <input
                className={inputClassName}
                name="integrationProvider"
                placeholder="Optional, for example Square or existing queue vendor"
              />
            </Field>
            <Field label="Integration notes">
              <input
                className={inputClassName}
                name="integrationNotes"
                placeholder="Optional workflow or technical notes"
              />
            </Field>
          </div>
        </Card>

        <Card>
          <SectionTitle kicker="Workspace" title="Restaurant profile" />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Organization name">
              <input className={inputClassName} name="organizationName" required />
            </Field>
            <Field label="Branch name">
              <input className={inputClassName} name="branchName" required />
            </Field>
            <Field label="Public slug">
              <input className={inputClassName} name="slug" placeholder="tokyo-halal-grill" />
            </Field>
            <Field label="Cuisine">
              <input className={inputClassName} defaultValue="Halal Japanese Fusion" name="cuisine" />
            </Field>
            <Field label="Neighborhood">
              <input className={inputClassName} defaultValue="Tokyo, Japan" name="neighborhood" />
            </Field>
            <Field label="Phone">
              <input className={inputClassName} name="phone" type="tel" />
            </Field>
            <Field label="Address">
              <input className={inputClassName} name="address" required />
            </Field>
            <Field label="Hero image URL">
              <input className={inputClassName} name="heroImageUrl" type="url" />
            </Field>
          </div>
          <Field className="mt-4" label="Description">
            <textarea
              className={`${inputClassName} min-h-28 resize-none`}
              name="description"
              required
            />
          </Field>
        </Card>

        <Card>
          <SectionTitle kicker="Operations" title="Hours and dining room" />
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <Field label="Opening time">
              <input className={inputClassName} defaultValue="11:00" name="openingTime" type="time" />
            </Field>
            <Field label="Closing time">
              <input className={inputClassName} defaultValue="22:00" name="closingTime" type="time" />
            </Field>
            <Field label="Tables">
              <input className={inputClassName} defaultValue="8" min="1" name="tableCount" type="number" />
            </Field>
            <Field label="Seats per table">
              <input className={inputClassName} defaultValue="4" min="1" name="tableCapacity" type="number" />
            </Field>
          </div>
        </Card>

        <Card>
          <SectionTitle kicker="Menu" title="Opening menu highlights" />
          <div className="mt-5 grid gap-4">
            {[1, 2, 3].map((index) => (
              <div className="grid gap-3 md:grid-cols-[0.9fr_1.4fr_8rem]" key={index}>
                <input
                  className={inputClassName}
                  name={`menuName${index}`}
                  placeholder={`Menu item ${index}`}
                  required={index === 1}
                />
                <input
                  className={inputClassName}
                  name={`menuDescription${index}`}
                  placeholder="Short description"
                  required={index === 1}
                />
                <input
                  className={inputClassName}
                  min="0"
                  name={`menuPrice${index}`}
                  placeholder="12.00"
                  step="0.01"
                  type="number"
                  required={index === 1}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle kicker="Staff" title="Invite a branch teammate" />
          <p className="mt-3 leading-7 text-stone-300">
            This creates a pending branch-scoped invitation. Until automated
            email acceptance is added, an admin can match this email to a
            Supabase user and create the final membership manually.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_14rem]">
            <Field label="Staff email">
              <input className={inputClassName} name="staffInviteEmail" type="email" />
            </Field>
            <Field label="Role">
              <select className={inputClassName} defaultValue="staff" name="staffInviteRole">
                <option value="staff">Staff</option>
                <option value="manager">Manager</option>
              </select>
            </Field>
          </div>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button>Create restaurant workspace</Button>
          <Button href="/staff" variant="secondary">
            Back to staff
          </Button>
          <Link className="self-center text-sm font-semibold text-orange-300" href="/restaurants">
            View public restaurants
          </Link>
        </div>
      </form>
    </Layout>
  );
}

const integrationOptions = [
  {
    value: "fully_integrated",
    title: "Category 1 - Fully Integrated Partner",
    description:
      "Already uses POS, queue, reservation, and digital operations. QueueFlow integrates for customer acquisition, Muslim audience reach, and tourism visibility.",
  },
  {
    value: "partially_digital",
    title: "Category 2 - Partially Digital Partner",
    description:
      "Has some systems but lacks customer-facing queue or reservation visibility. QueueFlow can fill those specific gaps without replacing existing tools.",
  },
  {
    value: "traditional",
    title: "Category 3 - Traditional Partner",
    description:
      "Uses walk-ins, paper queues, or phone reservations. QueueFlow can provide digital onboarding and basic queue, reservation, and operational tools.",
  },
] as const;

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none transition placeholder:text-stone-500 focus:border-orange-300 focus:ring-2 focus:ring-orange-300/25";

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-orange-300">{kicker}</p>
      <h2 className="mt-2 text-2xl font-bold text-cream">{title}</h2>
    </div>
  );
}

function Field({
  children,
  className = "",
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold text-stone-300">{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}
