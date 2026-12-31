import { forward } from "@/lib/agent";

export const GET = (request: Request) => forward(request, "/v1/conversations");
