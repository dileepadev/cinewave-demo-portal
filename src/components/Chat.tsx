"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Plus, Square, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Markdown from "react-markdown";
import type { ApprovalCard } from "@/lib/types";

type Message = UIMessage<unknown, { approval: ApprovalCard }>;

interface Conversation {
  id: string;
  title: string;
}

const SUGGESTIONS = ["What's showing?", "Showtimes for Orbit Nine", "My bookings"];

const WORKING: Record<string, string> = {
  list_movies: "Looking at the movies",
  movie_details: "Reading about the movie",
  find_showtimes: "Looking for showtimes",
  seat_map: "Checking the seats",
  my_bookings: "Looking at your bookings",
  hold_seats: "Checking the seats",
  cancel_booking: "Looking at your booking",
};

/** The API's own explanation, from an error or a response's body. */
export function explain(body: string) {
  try {
    const { detail } = JSON.parse(body) as { detail?: unknown };
    if (typeof detail === "string") return detail;
  } catch {
    // Not from the API
  }
  return "CineAgent couldn’t answer. Try again.";
}

interface Extra {
  conversation_id?: string | null;
  approvals?: Record<string, boolean>;
}

/** What the server needs: the new message or the answers, never the history. */
export function requestBody(messages: Message[], { conversation_id, approvals }: Extra) {
  const base = conversation_id ? { conversation_id } : {};
  if (approvals) return { ...base, approvals };
  const text = messages
    .at(-1)
    ?.parts.map((p) => (p.type === "text" ? p.text : ""))
    .join("");
  return { ...base, message: text };
}

export function Chat({ name, full = false }: { name: string; full?: boolean }) {
  const [current, setCurrent] = useState<string | null>(null);
  const [pending, setPending] = useState<ApprovalCard[]>([]);
  const transport = useMemo(
    () =>
      new DefaultChatTransport<Message>({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: requestBody(messages, (body ?? {}) as Extra),
        }),
        fetch: async (url, init) => {
          const response = await fetch(url, init);
          // The server names the conversation in its first answer.
          const id = response.headers.get("x-conversation-id");
          if (id) setCurrent(id);
          return response;
        },
      }),
    [],
  );
  const { messages, setMessages, sendMessage, status, stop, error, clearError } = useChat<Message>({
    transport,
    onData: (part) => {
      if (part.type === "data-approval") setPending((cards) => [...cards, part.data]);
    },
  });
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notice, setNotice] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (!full || busy) return;
    const abort = new AbortController();
    fetch("/api/conversations", { signal: abort.signal })
      .then(async (r) => (r.ok ? setConversations((await r.json()) as Conversation[]) : undefined))
      .catch(() => undefined);
    return () => abort.abort();
  }, [full, busy]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, pending, status]);

  const say = (text: string) => {
    if (!text.trim() || busy) return;
    clearError();
    setNotice("");
    setPending([]); // Writing something else declines what was open. The server does the same.
    void sendMessage({ text: text.trim() }, { body: { conversation_id: current } });
    input.current?.focus();
  };

  const answer = (yes: boolean) => {
    const approvals = Object.fromEntries(pending.map((c) => [c.tool_call_id, yes]));
    setPending([]);
    clearError();
    void sendMessage(undefined, { body: { conversation_id: current, approvals } });
    input.current?.focus();
  };

  const startNew = () => {
    void stop();
    setCurrent(null);
    setMessages([]);
    setPending([]);
    clearError();
    setNotice("");
    input.current?.focus();
  };

  const open = async (id: string) => {
    startNew();
    const response = await fetch(`/api/conversations/${id}`).catch(() => null);
    if (!response?.ok) return setNotice("This chat can’t be opened right now.");
    const found = (await response.json()) as { messages: Message[]; approvals: ApprovalCard[] };
    setCurrent(id);
    setMessages(found.messages);
    setPending(found.approvals);
  };

  const remove = async (id: string) => {
    const response = await fetch(`/api/conversations/${id}`, { method: "DELETE" }).catch(
      () => null,
    );
    if (!response?.ok) return setNotice("This chat couldn’t be deleted.");
    setConversations((all) => all.filter((c) => c.id !== id));
    if (current === id) startNew();
  };

  return (
    <div
      className={
        full
          ? "grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-4 md:grid-cols-[15rem_1fr] md:grid-rows-1 md:gap-6"
          : "contents"
      }
    >
      {full && (
        <aside aria-label="Your chats" className="flex min-h-0 flex-col gap-3">
          <button type="button" className="btn w-full btn-quiet" onClick={startNew}>
            <Plus aria-hidden className="size-4" /> New chat
          </button>
          <ul className="grid max-h-24 gap-1 overflow-y-auto md:max-h-none">
            {conversations.map((c) => (
              <li key={c.id} className="flex items-center rounded-lg hover:bg-raised">
                <button
                  type="button"
                  className="min-h-11 min-w-0 flex-1 cursor-pointer truncate px-3 text-left text-sm"
                  onClick={() => void open(c.id)}
                >
                  {c.title}
                </button>
                <button
                  type="button"
                  aria-label={`Delete the chat “${c.title}”`}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center text-muted hover:text-danger"
                  onClick={() => void remove(c.id)}
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <div className={`flex min-h-0 flex-1 flex-col ${full ? "panel" : ""}`}>
        <div
          ref={log}
          role="log"
          aria-label="Chat"
          aria-busy={busy}
          tabIndex={0}
          className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
        >
          {messages.length === 0 && (
            <div className="grid gap-4">
              <p>
                Hi {name}. I can find movies, hold seats and look after your bookings. I always ask
                before I change something.
              </p>
              <ul className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button type="button" className="btn btn-quiet" onClick={() => say(s)}>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {messages.map((message) => (
            <Bubble key={message.id} message={message} />
          ))}
          {busy && <Working message={messages.at(-1)} />}
          {pending.map((card) => (
            <Approval key={card.tool_call_id} card={card} />
          ))}
          {pending.length > 0 && !busy && (
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => answer(true)}>
                Confirm
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => answer(false)}>
                Decline
              </button>
            </div>
          )}
          {(error || notice) && (
            <p role="alert" className="text-sm font-medium text-danger">
              {notice || explain(error!.message)}
            </p>
          )}
        </div>
        <Composer input={input} busy={busy} onSend={say} onStop={() => void stop()} />
      </div>
    </div>
  );
}

function Bubble({ message }: { message: Message }) {
  const text = message.parts
    .flatMap((p) => (p.type === "text" && p.text ? [p.text] : []))
    .join("\n\n");
  if (!text) return null;
  if (message.role === "user") {
    return (
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2 wrap-anywhere whitespace-pre-wrap text-on-brand">
        <span className="sr-only">You: </span>
        {text}
      </p>
    );
  }
  return (
    <div className="prose-chat max-w-prose">
      <span className="sr-only">CineAgent: </span>
      <Markdown
        // Pictures could carry the chat to another server in their address.
        disallowedElements={["img"]}
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("/") && !href.startsWith("//") ? (
              <Link href={href} className="font-semibold link">
                {children}
              </Link>
            ) : (
              <a href={href} rel="noopener noreferrer nofollow" target="_blank" className="link">
                {children}
              </a>
            ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

function Working({ message }: { message?: Message }) {
  const last = message?.role === "assistant" ? message.parts.at(-1) : undefined;
  if (last?.type === "text" && last.text) return null;
  const tool = last?.type.startsWith("tool-") ? WORKING[last.type.slice(5)] : undefined;
  return <p className="animate-pulse text-sm text-muted">{tool ?? "Thinking"}…</p>;
}

function Approval({ card }: { card: ApprovalCard }) {
  return (
    <section aria-label={card.title} className="rounded-lg border-2 border-brand p-4">
      <h3 className="text-base">{card.title}?</h3>
      <ul className="mt-2 text-sm">
        {card.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

function Composer({
  input,
  busy,
  onSend,
  onStop,
}: {
  input: RefObject<HTMLTextAreaElement | null>;
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [text, setText] = useState("");
  const send = () => {
    if (busy || !text.trim()) return;
    onSend(text);
    setText("");
  };
  return (
    <form
      className="flex items-end gap-2 border-t border-line p-3"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        ref={input}
        aria-label="Message to CineAgent"
        placeholder="Ask about movies or bookings"
        rows={1}
        maxLength={2000}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
          }
        }}
        className="field field-sizing-content max-h-32 resize-none"
      />
      {busy ? (
        <button
          type="button"
          aria-label="Stop reading"
          className="btn btn-quiet px-3"
          onClick={onStop}
        >
          <Square aria-hidden className="size-5" />
        </button>
      ) : (
        <button aria-label="Send" className="btn btn-primary px-3" disabled={!text.trim()}>
          <ArrowUp aria-hidden className="size-5" />
        </button>
      )}
    </form>
  );
}
