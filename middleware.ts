import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type UserRole = "customer" | "restaurant_owner" | "restaurant_staff" | "admin";

type SupabaseAuthUser = {
  app_metadata?: { role?: string };
};

const accessTokenCookie = "queueflow-access-token";
const refreshTokenCookie = "queueflow-refresh-token";

const protectedRoutes: Array<{
  pattern: RegExp;
  roles: UserRole[];
}> = [
  { pattern: /^\/admin(?:\/.*)?$/, roles: ["admin"] },
  { pattern: /^\/onboarding\/restaurant(?:\/.*)?$/, roles: ["restaurant_owner", "admin"] },
  { pattern: /^\/staff(?:\/.*)?$/, roles: ["customer", "restaurant_owner", "restaurant_staff", "admin"] },
  { pattern: /^\/queue(?:\/.*)?$/, roles: ["customer"] },
  { pattern: /^\/reservations(?:\/.*)?$/, roles: ["customer"] },
  { pattern: /^\/restaurants\/[^/]+\/reserve$/, roles: ["customer"] },
];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path === "/staff/demo") {
    return NextResponse.next();
  }

  if (/^\/staff\/invite\/[^/]+$/.test(path)) {
    return NextResponse.next();
  }

  const route = protectedRoutes.find((candidate) => candidate.pattern.test(path));

  if (!route) {
    return NextResponse.next();
  }

  const token = request.cookies.get(accessTokenCookie)?.value;
  const role = token ? await getVerifiedRole(token) : null;

  if (!role) {
    const refreshed = await refreshSession(
      request.cookies.get(refreshTokenCookie)?.value,
    );

    if (refreshed) {
      const response = NextResponse.redirect(request.nextUrl);
      const secure = process.env.NODE_ENV === "production";

      response.cookies.set(accessTokenCookie, refreshed.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60,
      });
      response.cookies.set(refreshTokenCookie, refreshed.refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return response;
    }

    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (!token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (!route.roles.includes(role)) {
    return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
  }

  if (
    path.startsWith("/staff") &&
    role === "customer" &&
    !(await hasBranchMembership(token))
  ) {
    return NextResponse.redirect(new URL("/restaurants", request.url));
  }

  return NextResponse.next();
}

async function refreshSession(refreshToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || !refreshToken) {
    return null;
  }

  try {
    const response = await fetch(
      `${url}/auth/v1/token?grant_type=refresh_token`,
      {
        method: "POST",
        headers: {
          apikey: anonKey,
          authorization: `Bearer ${anonKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return null;
    }

    const session = (await response.json()) as {
      access_token?: string;
      refresh_token?: string;
      user?: SupabaseAuthUser;
    };

    if (!session.access_token || !session.refresh_token || !session.user) {
      return null;
    }

    return {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      role: getRoleFromUser(session.user),
    };
  } catch {
    return null;
  }
}

async function hasBranchMembership(accessToken: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return false;
  }

  try {
    const response = await fetch(
      `${url}/rest/v1/branch_memberships?select=id&limit=1`,
      {
        headers: {
          apikey: anonKey,
          authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );

    return response.ok && ((await response.json()) as unknown[]).length > 0;
  } catch {
    return false;
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/onboarding/restaurant/:path*",
    "/staff/:path*",
    "/queue/:path*",
    "/reservations/:path*",
    "/restaurants/:slug/reserve",
  ],
};

async function getVerifiedRole(accessToken: string): Promise<UserRole | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: anonKey,
        authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return getRoleFromUser((await response.json()) as SupabaseAuthUser);
  } catch {
    return null;
  }
}

function getRoleFromUser(user: SupabaseAuthUser): UserRole {
  const role = user.app_metadata?.role;

  return role === "restaurant_owner" || role === "restaurant_staff" || role === "admin"
    ? role
    : "customer";
}

function getHomeForRole(role: UserRole) {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "restaurant_owner" || role === "restaurant_staff") {
    return "/staff";
  }

  return "/restaurants";
}
