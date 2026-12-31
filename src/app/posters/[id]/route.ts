import { coreUrl } from "@/lib/config";

/** Passes a poster through, so the browser only ever talks to this portal. */
export async function GET(_: Request, { params }: RouteContext<"/posters/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/.test(id)) return new Response(null, { status: 404 });
  const poster = await fetch(`${coreUrl}/v1/posters/${id}`, {
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  const type = poster?.headers.get("content-type") ?? "";
  if (!poster?.ok || !/^image\/(png|jpeg|webp)$/.test(type)) {
    return new Response(null, { status: poster?.status === 404 ? 404 : 502 });
  }
  return new Response(poster.body, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
