import { Chat } from "@/components/Chat";
import { requireUser } from "@/lib/api";

export const metadata = { title: "CineAgent" };

export default async function ChatPage() {
  const user = await requireUser("/chat");
  return (
    <div className="wrap flex h-[calc(100dvh-6.5rem)] min-h-112 flex-col py-6 sm:h-[calc(100dvh-3.75rem)]">
      <h1 className="text-2xl">CineAgent</h1>
      <p className="mt-1 mb-5 text-sm text-muted">
        It acts as {user.name}. What you write goes to a language model, so leave out private
        things.
      </p>
      <Chat name={user.name} full />
    </div>
  );
}
