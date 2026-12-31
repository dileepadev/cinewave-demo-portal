"use client";

import { Maximize2, MessageCircle, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const Chat = dynamic(() => import("./Chat").then((m) => m.Chat));

/** CineAgent on every page but its own, and never over a payment. */
export function ChatWidget({ name }: { name?: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    // On the document, because a button that is gone after a click takes the focus with it.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (/^\/(chat|checkout|sign-|admin|showtimes)/.test(path)) return null;
  const look =
    "btn btn-primary fixed right-4 bottom-4 z-30 rounded-full shadow-lg sm:right-6 sm:bottom-6";
  const label = (
    <>
      <MessageCircle aria-hidden className="size-5" />
      <span className="max-sm:sr-only">Ask CineAgent</span>
    </>
  );
  if (!name) {
    return (
      <aside aria-label="Assistant">
        <Link href="/chat" className={look}>
          {label}
        </Link>
      </aside>
    );
  }
  return (
    <aside aria-label="Assistant">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        className={look}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="CineAgent"
          tabIndex={-1}
          className="fixed inset-x-2 bottom-2 z-40 flex h-[min(36rem,calc(100dvh-1rem))] flex-col panel shadow-2xl outline-none sm:right-6 sm:bottom-6 sm:left-auto sm:w-96"
        >
          <div className="flex items-center border-b border-line pl-4">
            <h2 className="mr-auto text-base">CineAgent</h2>
            <Link href="/chat" aria-label="Open the full page" className="btn px-3">
              <Maximize2 aria-hidden className="size-4" />
            </Link>
            <button type="button" aria-label="Close" className="btn px-3" onClick={close}>
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <Chat name={name} />
        </div>
      )}
    </aside>
  );
}
