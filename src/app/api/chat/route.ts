import { forward } from "@/lib/agent";

export const maxDuration = 60;

export const POST = (request: Request) => forward(request, "/v1/chat");
