import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ApiError } from "./api";
import type { FormState } from "./types";

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Runs a form's work, and turns the API's refusal into something the form can show. */
export async function attempt(work: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await work()) ?? {};
  } catch (error) {
    unstable_rethrow(error); // Redirects are thrown too
    if (!(error instanceof ApiError)) throw error;
    const message =
      error.status === 401 && error.code === "not_signed_in"
        ? "Your session has ended. Sign in again."
        : error.message;
    return { error: message, fields: error.fields };
  }
}
