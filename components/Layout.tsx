import { Navbar } from "@/components/Navbar";
import { NotificationPanel } from "@/components/notifications/NotificationPanel";
import { RealtimeRefresh } from "@/components/realtime/RealtimeRefresh";
import { getCurrentUser } from "@/lib/auth/server";
import { isDemoModeEnabled } from "@/lib/demo-mode";
import { getCurrentNotifications } from "@/lib/restaurants";
import type { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
};

export async function Layout({ children }: LayoutProps) {
  const [demoModeEnabled, user, notifications] = await Promise.all([
    isDemoModeEnabled(),
    getCurrentUser(),
    getCurrentNotifications(),
  ]);

  return (
    <div className="min-h-screen overflow-hidden">
      <RealtimeRefresh />
      <Navbar demoModeEnabled={demoModeEnabled} user={user} />
      <NotificationPanel notifications={notifications} />
      <main className="mx-auto w-full max-w-7xl px-5 sm:px-8">{children}</main>
      <footer className="mx-auto mt-10 flex w-full max-w-7xl flex-wrap gap-4 px-5 pb-8 text-sm text-stone-500 sm:px-8">
        <a className="transition hover:text-orange-300" href="/for-restaurants">For Restaurants</a>
        <a className="transition hover:text-orange-300" href="/privacy">Privacy</a>
        <a className="transition hover:text-orange-300" href="/terms">Terms</a>
        <a className="transition hover:text-orange-300" href="/data-policy">Data Policy</a>
        <a className="transition hover:text-orange-300" href="/reservation-policy">Reservation Policy</a>
      </footer>
    </div>
  );
}
