import { getSupabaseAccessToken } from "@/lib/auth/server";

type RequestOptions = {
  returning?: "minimal" | "representation";
  single?: boolean;
  useUserToken?: boolean;
};

export class SupabaseRestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function selectRows<T>(
  table: string,
  query = "",
  options: RequestOptions = {},
) {
  return request<T[]>(table, {
    method: "GET",
    query,
    options,
  });
}

export async function selectSingle<T>(
  table: string,
  query = "",
  options: RequestOptions = {},
) {
  const rows = await selectRows<T>(table, query, options);

  return rows[0];
}

export async function insertRow<T>(
  table: string,
  body: unknown,
  options: RequestOptions = { returning: "representation" },
) {
  const rows = await request<T[]>(table, {
    method: "POST",
    body,
    options: { returning: "representation", ...options },
  });

  return rows[0];
}

export async function updateRows<T>(
  table: string,
  query: string,
  body: unknown,
  options: RequestOptions = { returning: "representation" },
) {
  return request<T[]>(table, {
    method: "PATCH",
    query,
    body,
    options: { returning: "representation", ...options },
  });
}

export async function deleteRows<T>(
  table: string,
  query: string,
  options: RequestOptions = { returning: "minimal" },
) {
  return request<T[]>(table, {
    method: "DELETE",
    query,
    options,
  });
}

export async function callRpc<T>(
  functionName: string,
  body: unknown,
  options: RequestOptions = { returning: "representation" },
) {
  return request<T>(`rpc/${functionName}`, {
    method: "POST",
    body,
    options: { returning: "representation", ...options },
  });
}

async function request<T>(
  table: string,
  {
    body,
    method,
    options,
    query,
  }: {
    method: "DELETE" | "GET" | "PATCH" | "POST";
    query?: string;
    body?: unknown;
    options: RequestOptions;
  },
) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new SupabaseRestError(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      500,
    );
  }

  const accessToken = options.useUserToken ? await getSupabaseAccessToken() : null;
  const response = await fetch(
    `${url}/rest/v1/${table}${query ? `?${query}` : ""}`,
    {
      method,
      headers: {
        apikey: anonKey,
        authorization: `Bearer ${accessToken ?? anonKey}`,
        "content-type": "application/json",
        prefer: getPreferHeader(options),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new SupabaseRestError(
      detail || `Supabase request failed for ${table}.`,
      response.status,
    );
  }

  if (options.returning === "minimal" || response.status === 204) {
    return [] as T;
  }

  return (await response.json()) as T;
}

function getPreferHeader(options: RequestOptions) {
  const values = [
    options.returning === "minimal" ? "return=minimal" : "return=representation",
  ];

  if (options.single) {
    values.push("missing=default");
  }

  return values.join(",");
}

export function eq(column: string, value: string | number | boolean) {
  return `${column}=eq.${encodeURIComponent(String(value))}`;
}

export function inList(column: string, values: Array<string | number>) {
  return `${column}=in.(${values.map((value) => encodeURIComponent(String(value))).join(",")})`;
}

export function order(column: string, ascending = true) {
  return `order=${column}.${ascending ? "asc" : "desc"}`;
}
