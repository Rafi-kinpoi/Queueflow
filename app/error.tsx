"use client";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <Card className="shadow-glow">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-300">
          QueueFlow needs a moment
        </p>
        <h1 className="mt-5 text-4xl font-bold text-cream">
          We could not load the latest restaurant data.
        </h1>
        <p className="mt-4 leading-8 text-stone-300">
          {error.message || "Check the Supabase connection and try again."}
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </Card>
    </div>
  );
}
