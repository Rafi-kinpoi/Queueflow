"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const realtimeTables = [
  "live_queue",
  "queue_entries",
  "reservations",
  "reservation_tables",
  "public_table_availability",
] as const;

type RealtimeMessage = {
  event?: string;
  payload?: {
    status?: string;
  };
};

export function RealtimeRefresh() {
  const pathname = usePathname();
  const router = useRouter();
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey || !shouldSubscribe(pathname)) {
      return;
    }

    let closedByComponent = false;
    let ref = 1;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let socket: WebSocket | null = null;

    const scheduleRefresh = () => {
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
      }

      refreshTimer.current = setTimeout(() => {
        router.refresh();
      }, 450);
    };

    const connect = () => {
      socket = new WebSocket(buildRealtimeUrl(supabaseUrl, anonKey));

      socket.addEventListener("open", () => {
        socket?.send(
          JSON.stringify({
            topic: "realtime:queueflow-live",
            event: "phx_join",
            payload: {
              config: {
                broadcast: { self: false },
                presence: { key: "" },
                postgres_changes: realtimeTables.map((table) => ({
                  event: "*",
                  schema: "public",
                  table,
                })),
              },
            },
            ref: `${ref}`,
          }),
        );
        ref += 1;

        heartbeatTimer = setInterval(() => {
          socket?.send(
            JSON.stringify({
              topic: "phoenix",
              event: "heartbeat",
              payload: {},
              ref: `${ref}`,
            }),
          );
          ref += 1;
        }, 25000);
      });

      socket.addEventListener("message", (event) => {
        const message = parseRealtimeMessage(event.data);

        if (
          message?.event === "postgres_changes" ||
          message?.payload?.status === "ok"
        ) {
          scheduleRefresh();
        }
      });

      socket.addEventListener("close", () => {
        if (heartbeatTimer) {
          clearInterval(heartbeatTimer);
        }

        if (!closedByComponent) {
          reconnectTimer = setTimeout(connect, 2500);
        }
      });
    };

    connect();

    return () => {
      closedByComponent = true;

      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
      }

      socket?.close();
    };
  }, [pathname, router]);

  return null;
}

function buildRealtimeUrl(supabaseUrl: string, anonKey: string) {
  const realtimeUrl = supabaseUrl.replace(/^http/, "ws");

  return `${realtimeUrl}/realtime/v1/websocket?apikey=${encodeURIComponent(
    anonKey,
  )}&vsn=1.0.0`;
}

function parseRealtimeMessage(data: string): RealtimeMessage | null {
  try {
    return JSON.parse(data) as RealtimeMessage;
  } catch {
    return null;
  }
}

function shouldSubscribe(pathname: string) {
  return (
    pathname === "/" ||
    pathname.startsWith("/restaurants") ||
    pathname.startsWith("/queue") ||
    pathname.startsWith("/reservations") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/admin")
  );
}
