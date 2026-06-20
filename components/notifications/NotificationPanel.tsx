import { Badge } from "@/components/Badge";
import type { NotificationSummary } from "@/lib/restaurants";

type NotificationPanelProps = {
  notifications: NotificationSummary[];
};

export function NotificationPanel({ notifications }: NotificationPanelProps) {
  if (notifications.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mt-4 w-full max-w-7xl px-5 sm:px-8">
      <div className="rounded-xl border border-orange-300/15 bg-stone-950/60 p-4 shadow-2xl shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge>Live notifications</Badge>
            <p className="mt-2 text-sm text-stone-300">
              Recent queue, reservation, and staff activity.
            </p>
          </div>
          <p className="text-sm font-semibold text-orange-300">
            {notifications.length} update{notifications.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {notifications.slice(0, 3).map((notification) => (
            <article
              className="rounded-lg border border-white/10 bg-black/25 p-3"
              key={notification.id}
            >
              <p className="text-sm font-bold text-cream">{notification.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-stone-400">
                {notification.message}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
