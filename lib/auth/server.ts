import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { AuthUser, UserRole } from "@/lib/auth/types";

const accessTokenCookie = "queueflow-access-token";
const refreshTokenCookie = "queueflow-refresh-token";

type SupabaseAuthUser = {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    role?: string;
  };
  app_metadata?: {
    role?: string;
  };
};

type SupabaseAuthResponse = {
  access_token?: string;
  refresh_token?: string;
  user?: SupabaseAuthUser;
  error?: string;
  msg?: string;
};

export type AuthResult =
  | { ok: true; redirectTo: string }
  | { ok: false; message: string };

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(accessTokenCookie)?.value;

  if (!accessToken) {
    return null;
  }

  const verified = await fetchSupabaseUser(accessToken);

  if (verified) {
    return verified;
  }
  return null;
});

export async function getSupabaseAccessToken() {
  const cookieStore = await cookies();

  return cookieStore.get(accessTokenCookie)?.value ?? null;
}

export async function signInWithPassword(
  email: string,
  password: string,
): Promise<AuthResult> {
  const response = await callSupabaseAuth<SupabaseAuthResponse>(
    "/auth/v1/token?grant_type=password",
    {
      email,
      password,
    },
  );

  if (!response.access_token || !response.refresh_token || !response.user) {
    return {
      ok: false,
      message: response.error ?? response.msg ?? "Unable to sign in.",
    };
  }

  await persistSession(response);

  return { ok: true, redirectTo: getHomeForRole(getRoleFromAuthUser(response.user)) };
}

export async function signUpWithPassword({
  email,
  fullName,
  password,
  role,
}: {
  email: string;
  fullName: string;
  password: string;
  role: UserRole;
}): Promise<AuthResult> {
  const response = await callSupabaseAuth<SupabaseAuthResponse>("/auth/v1/signup", {
    email,
    password,
    data: {
      full_name: fullName,
      role,
    },
  });

  if (!response.user) {
    return {
      ok: false,
      message: response.error ?? response.msg ?? "Unable to create your account.",
    };
  }

  if (!response.access_token || !response.refresh_token) {
    return {
      ok: true,
      redirectTo: "/auth/login?message=Check your email to confirm your account.",
    };
  }

  await persistSession(response);
  await upsertUserProfile(response.access_token, response.user, fullName, role);

  return { ok: true, redirectTo: getHomeForRole(role) };
}

export async function signOut() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(accessTokenCookie)?.value;

  if (accessToken) {
    await callSupabaseAuth("/auth/v1/logout", undefined, accessToken);
  }

  clearAuthCookies(cookieStore);
  redirect("/auth/login");
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!allowedRoles.includes(user.role)) {
    redirect(getHomeForRole(user.role));
  }

  return user;
}

export function getHomeForRole(role: UserRole) {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "restaurant_owner" || role === "restaurant_staff") {
    return "/staff";
  }

  return "/restaurants";
}

async function persistSession(response: SupabaseAuthResponse) {
  if (!response.access_token || !response.refresh_token || !response.user) {
    return;
  }

  const cookieStore = await cookies();
  const secure = process.env.NODE_ENV === "production";

  cookieStore.set(accessTokenCookie, response.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60,
  });
  cookieStore.set(refreshTokenCookie, response.refresh_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function fetchSupabaseUser(accessToken: string): Promise<AuthUser | null> {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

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

    const user = (await response.json()) as SupabaseAuthUser;

    return {
      id: user.id,
      email: user.email ?? "",
      fullName: user.user_metadata?.full_name ?? "QueueFlow User",
      role: getRoleFromAuthUser(user),
    };
  } catch {
    return null;
  }
}

async function upsertUserProfile(
  accessToken: string,
  user: SupabaseAuthUser,
  fullName: string,
  role: UserRole,
) {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey || !user.email) {
    return;
  }

  await fetch(`${url}/rest/v1/users?on_conflict=id`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      id: user.id,
      full_name: fullName,
      email: user.email,
      role,
    }),
  });
}

async function callSupabaseAuth<T = unknown>(
  path: string,
  body?: unknown,
  accessToken?: string,
): Promise<T> {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    return {
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    } as T;
  }

  const response = await fetch(`${url}${path}`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      authorization: `Bearer ${accessToken ?? anonKey}`,
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  return (await response.json().catch(() => ({}))) as T;
}

function getRoleFromAuthUser(user: SupabaseAuthUser): UserRole {
  const elevatedRole = user.app_metadata?.role;

  return elevatedRole === "restaurant_owner" ||
    elevatedRole === "restaurant_staff" ||
    elevatedRole === "admin"
    ? elevatedRole
    : "customer";
}

function clearAuthCookies(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  [
    accessTokenCookie,
    refreshTokenCookie,
  ].forEach((name) => cookieStore.delete(name));
}

function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function getSupabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}
