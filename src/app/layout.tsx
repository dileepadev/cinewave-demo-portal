import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ChatWidget } from "@/components/ChatWidget";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getUser } from "@/lib/api";
import { THEME, portalUrl } from "@/lib/config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(portalUrl),
  title: { default: "CineWave", template: "%s · CineWave" },
  description: "Pick a movie, choose your seats and pay, or ask CineAgent to do it with you.",
  openGraph: { siteName: "CineWave", type: "website" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = (await cookies()).get(THEME)?.value;
  // The pages explain an outage. The frame around them stays.
  const user = await getUser().catch(() => null);
  return (
    <html
      lang="en"
      className={inter.variable}
      data-theme={theme === "dark" || theme === "light" ? theme : undefined}
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="fixed top-2 left-2 z-50 btn btn-primary not-focus:sr-only focus:not-sr-only"
        >
          Skip to content
        </a>
        <Header user={user} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <ChatWidget name={user?.name} />
      </body>
    </html>
  );
}
