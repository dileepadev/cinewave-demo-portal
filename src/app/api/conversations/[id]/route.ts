import { forward } from "@/lib/agent";

async function handle(request: Request, { params }: RouteContext<"/api/conversations/[id]">) {
  const { id } = await params;
  return forward(request, `/v1/conversations/${encodeURIComponent(id)}`);
}

export { handle as DELETE, handle as GET };
