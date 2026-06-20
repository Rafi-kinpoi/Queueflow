type QueuePositionBadgeProps = {
  position: number;
};

export function QueuePositionBadge({ position }: QueuePositionBadgeProps) {
  const label = position > 0 ? `#${position}` : "Done";

  return (
    <span className="inline-flex h-16 min-w-16 items-center justify-center rounded-full bg-orange-500 px-4 text-2xl font-black text-stone-950 shadow-glow">
      {label}
    </span>
  );
}
