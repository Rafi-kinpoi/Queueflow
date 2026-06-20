import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";

export const metadata = {
  title: "For Restaurants | QueueFlow",
  description:
    "QueueFlow integration options for restaurants at every digital maturity level.",
};

const integrationPaths = [
  {
    badge: "Category 1",
    title: "Fully Integrated Partners",
    description:
      "For restaurants already using POS, queue, reservation, and digital operations. QueueFlow integrates with those systems rather than replacing them.",
    points: [
      "Customer acquisition and Muslim audience reach",
      "Tourism and halal ecosystem visibility",
      "API-powered customer-facing queue information",
    ],
  },
  {
    badge: "Category 2",
    title: "Partially Digital Partners",
    description:
      "For restaurants with some systems but missing customer-facing queue, reservation, or availability visibility.",
    points: [
      "Connect existing POS or reservation tools",
      "Add queue and reservation visibility where needed",
      "Keep current systems and workflows",
    ],
  },
  {
    badge: "Category 3",
    title: "Traditional Partners",
    description:
      "For walk-in restaurants using paper queues, phone reservations, or no digital operations.",
    points: [
      "Digital onboarding into the halal dining ecosystem",
      "Basic queue and reservation tools",
      "Customer-facing discovery and operational visibility",
    ],
  },
];

const revenueStreams = [
  {
    title: "Customer Acquisition",
    description:
      "Future completed-visit commissions or fixed referral fees, backed by transparent conversion attribution.",
  },
  {
    title: "Featured Listings",
    description:
      "Quality-gated sponsored visibility. Payment never automatically outranks restaurants with stronger trust and customer signals.",
  },
  {
    title: "Tourism Partnerships",
    description:
      "Referral partnerships with hotels, travel agencies, Muslim tourism groups, mosques, and community organizations.",
  },
  {
    title: "Integration Services",
    description:
      "Optional implementation and digital onboarding support for partially digital and traditional partners.",
  },
];

export default function ForRestaurantsPage() {
  return (
    <Layout>
      <section className="py-10 sm:py-14">
        <Badge>QueueFlow for restaurants</Badge>
        <div className="mt-5 max-w-4xl">
          <h1 className="text-4xl font-bold text-cream sm:text-5xl">
            Reach halal diners without replacing your restaurant systems.
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-300">
            QueueFlow is a halal dining ecosystem and customer acquisition
            platform connecting Muslim residents and tourists with trusted
            restaurants across Japan.
          </p>
        </div>
      </section>

      <section className="grid gap-5 pb-12 lg:grid-cols-3">
        {integrationPaths.map((path) => (
          <Card className="flex h-full flex-col" key={path.title}>
            <Badge>{path.badge}</Badge>
            <h2 className="mt-5 text-2xl font-bold text-cream">{path.title}</h2>
            <p className="mt-3 leading-7 text-stone-300">{path.description}</p>
            <div className="mt-5 space-y-3">
              {path.points.map((point) => (
                <div
                  className="rounded-lg border border-white/10 bg-stone-950/55 p-4 text-sm font-semibold text-stone-200"
                  key={point}
                >
                  {point}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </section>

      <section className="pb-12">
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="border-orange-400/25 bg-orange-500/[0.06]">
            <Badge>Interactive Staff Demo</Badge>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Operate a restaurant live
            </h2>
            <p className="mt-3 leading-7 text-stone-300">
              Manage queues, tables, reservations, menus, and predictions while
              a customer app preview updates in real time.
            </p>
            <Button className="mt-5" href="/staff/demo">
              Open staff demo
            </Button>
          </Card>

          <Card className="border-orange-400/25 bg-orange-500/[0.06]">
            <Badge>Restaurant Demo Mode</Badge>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Show measurable restaurant impact
            </h2>
            <p className="mt-3 leading-7 text-stone-300">
              Present customer acquisition, completed visits, queue retention,
              conversion, utilization, and ecosystem impact.
            </p>
            <Button className="mt-5" href="/for-restaurants/success-demo">
              Open success demo
            </Button>
          </Card>

          <Card>
            <Badge>Integration Demo Mode</Badge>
            <h2 className="mt-4 text-2xl font-bold text-cream">
              Explain how QueueFlow connects
            </h2>
            <p className="mt-3 leading-7 text-stone-300">
              Walk through fully integrated, partially digital, and traditional
              partner paths with realistic events and timelines.
            </p>
            <Button
              className="mt-5"
              href="/for-restaurants/integration-demo"
              variant="secondary"
            >
              Open integration demo
            </Button>
          </Card>
        </div>
      </section>

      <section className="pb-12">
        <Badge>Business model</Badge>
        <h2 className="mt-4 text-3xl font-bold text-cream">
          Revenue grows when the ecosystem creates value
        </h2>
        <p className="mt-3 max-w-4xl leading-7 text-stone-300">
          QueueFlow does not require a mandatory monthly subscription. The
          platform is designed around attributable customer acquisition,
          responsible featured visibility, tourism referrals, and optional
          implementation support.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {revenueStreams.map((stream) => (
            <Card key={stream.title}>
              <h3 className="text-xl font-bold text-cream">{stream.title}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-400">
                {stream.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="pb-12">
        <Card className="border-emerald-400/25">
          <Badge tone="live">Future QueueFlow Verified</Badge>
          <h2 className="mt-4 text-3xl font-bold text-cream">
            Trust and quality come before sponsorship
          </h2>
          <p className="mt-3 max-w-4xl leading-7 text-stone-300">
            Verification eligibility can consider halal status, ratings,
            customer satisfaction, queue reliability, queue accuracy, and
            operational data quality. Sponsored restaurants are clearly
            labeled, and sponsorship provides only a limited ranking signal.
          </p>
        </Card>
      </section>

      <section className="pb-12">
        <Card className="shadow-glow">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <Badge>Flexible onboarding</Badge>
              <h2 className="mt-4 text-3xl font-bold text-cream">
                Join the ecosystem at your current digital maturity.
              </h2>
              <p className="mt-3 max-w-3xl leading-7 text-stone-300">
                Fully integrated partners connect existing systems. Partially
                digital partners add only the missing customer-facing tools.
                Traditional partners can start with basic digital onboarding.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/onboarding/restaurant">Start onboarding</Button>
              <Button href="/auth/login" variant="secondary">
                Restaurant login
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </Layout>
  );
}
