import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  tone?: "default" | "live";
};

const tones = {
  default: "border-orange-400/30 bg-orange-500/10 text-orange-200",
  live: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
};

export function Badge({ children, tone = "default" }: BadgeProps) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
