import { Card } from "@/components/Card";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
      <Card className="shadow-glow">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-300">
          Loading QueueFlow
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              className="h-28 animate-pulse rounded-lg border border-white/10 bg-white/[0.04]"
              key={item}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
