import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ACCESS, coreUrl, visitorHeaders } from "./config";
import type { User } from "./types";

/** The core API's explanation of what went wrong, ready to show. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

export async function accessToken() {
  return (await cookies()).get(ACCESS)?.value;
}

export async function toApiError(response: Response) {
  const problem = (await response.json().catch(() => ({}))) as {
    code?: string;
    detail?: string;
    errors?: { field: string; message: string }[];
  };
  const fields = Object.fromEntries((problem.errors ?? []).map((e) => [e.field, e.message]));
  return new ApiError(
    response.status,
    problem.code ?? "error",
    typeof problem.detail === "string" ? problem.detail : "Something went wrong. Try again.",
    fields,
  );
}

/** Calls the core API with the visitor's own token. */
export async function api<T>(path: string, { method = "GET", body, query }: Options = {}) {
  const url = new URL(path, coreUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  const token = await accessToken();
  const form = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...visitorHeaders(await headers()),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body && !form ? { "Content-Type": "application/json" } : {}),
      },
      body: form ? body : body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError(503, "unreachable", "CineWave can't be reached right now. Try again soon.");
  }
  if (!response.ok) throw await toApiError(response);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

/** Like `api`, for pages: a missing thing is the 404 page. */
export async function load<T>(path: string, options?: Options) {
  try {
    return await api<T>(path, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

/** The signed-in user, or null. One request per page, however often it is asked. */
export const getUser = cache(async (): Promise<User | null> => {
  if (!(await accessToken())) return null;
  try {
    return await api<User>("/v1/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function requireUser(path: string) {
  const user = await getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(path)}`);
  return user;
}

/** Hides the admin area from customers. The core API checks every request again. */
export async function requireStaff(path: string) {
  const user = await requireUser(path);
  if (user.role === "customer") notFound();
  return { user, readOnly: user.role !== "admin" };
}
