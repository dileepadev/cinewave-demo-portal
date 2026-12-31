"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/actions/account";

export function ThemeButton() {
  return (
    <button
      type="button"
      aria-label="Switch between light and dark"
      className="btn px-3 hover:bg-raised"
      onClick={() => {
        const root = document.documentElement;
        const dark = root.dataset.theme
          ? root.dataset.theme === "dark"
          : matchMedia("(prefers-color-scheme: dark)").matches;
        root.dataset.theme = dark ? "light" : "dark";
        void setTheme(dark ? "light" : "dark");
      }}
    >
      <Sun aria-hidden className="size-5 in-data-[theme=dark]:hidden" />
      <Moon aria-hidden className="hidden size-5 in-data-[theme=dark]:block" />
    </button>
  );
}
