import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { Layout } from "@/components/Layout";

type LegalPageProps = {
  badge: string;
  title: string;
  intro: string;
  sections: Array<{
    title: string;
    body: string;
  }>;
};

export function LegalPage({ badge, intro, sections, title }: LegalPageProps) {
  return (
    <Layout>
      <section className="mx-auto max-w-4xl py-10 lg:py-16">
        <Badge>{badge}</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 leading-8 text-stone-300">{intro}</p>
        <div className="mt-8 space-y-4">
          {sections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-2xl font-bold text-cream">{section.title}</h2>
              <p className="mt-3 leading-7 text-stone-300">{section.body}</p>
            </Card>
          ))}
        </div>
      </section>
    </Layout>
  );
}
