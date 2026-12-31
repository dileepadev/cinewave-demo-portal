"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { accessToken, api } from "@/lib/api";
import { ACCESS, REFRESH, THEME, agentUrl, sessionCookies } from "@/lib/config";
import { DEMO } from "@/lib/demo";
import { attempt, text } from "@/lib/form";
import { safePath } from "@/lib/navigation";
import type { FormState, TokenPair, User } from "@/lib/types";

async function start(path: string, body: Record<string, string>, next: unknown): Promise<never> {
  const tokens = await api<TokenPair>(path, { method: "POST", body });
  const jar = await cookies();
  for (const cookie of sessionCookies(tokens)) jar.set(cookie);
  redirect(safePath(next));
}

async function forget() {
  const jar = await cookies();
  jar.delete(ACCESS);
  jar.delete(REFRESH);
}

export async function signIn(_: FormState, form: FormData) {
  return attempt(() =>
    start(
      "/v1/auth/login",
      { email: text(form, "email"), password: String(form.get("password") ?? "") },
      form.get("next"),
    ),
  );
}

export async function signInDemo(_: FormState, form: FormData) {
  const account = form.get("account") === "staff" ? DEMO.staff : DEMO.customer;
  const next = form.get("account") === "staff" ? "/admin" : form.get("next");
  return attempt(() => start("/v1/auth/login", account, next));
}

export async function signUp(_: FormState, form: FormData) {
  return attempt(() =>
    start(
      "/v1/auth/register",
      {
        name: text(form, "name"),
        email: text(form, "email"),
        password: String(form.get("password") ?? ""),
      },
      form.get("next"),
    ),
  );
}

export async function signOut() {
  const refresh_token = (await cookies()).get(REFRESH)?.value;
  if (refresh_token) {
    // Signing out here works even when the API is away.
    await api("/v1/auth/logout", { method: "POST", body: { refresh_token } }).catch(() => null);
  }
  await forget();
  redirect("/");
}

export async function updateName(_: FormState, form: FormData) {
  return attempt(async () => {
    await api<User>("/v1/me", { method: "PATCH", body: { name: text(form, "name") } });
    return { done: "Name saved." };
  });
}

export async function changePassword(_: FormState, form: FormData) {
  return attempt(async () => {
    const body = {
      current_password: String(form.get("current_password") ?? ""),
      new_password: String(form.get("new_password") ?? ""),
    };
    await api<User>("/v1/me", { method: "PATCH", body });
    await forget();
    redirect("/sign-in?notice=password");
  });
}

export async function deleteAccount(): Promise<FormState> {
  return attempt(async () => {
    // First, while the token still works. If it fails, the chats go after 7 days by themselves.
    await fetch(`${agentUrl}/v1/conversations`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${await accessToken()}` },
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    await api("/v1/me", { method: "DELETE" });
    await forget();
    redirect("/?notice=deleted");
  });
}

export async function setTheme(theme: "light" | "dark") {
  (await cookies()).set(THEME, theme === "dark" ? "dark" : "light", {
    path: "/",
    sameSite: "lax",
    maxAge: 365 * 24 * 60 * 60,
  });
}
