import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { MenuButton } from "@/components/MenuButton";
import { SearchBar } from "@/components/SearchBar";
import { TabBar } from "@/components/TabBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luck Box",
  description: "Picks on Kalshi and Polymarket US markets, from people you follow.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Luck Box" },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <div className="stage">
          <div className="phone">
            <main className="screen">{children}</main>
            <MenuButton />
            <Suspense>
              <SearchBar />
            </Suspense>
            <TabBar />
          </div>
        </div>
      </body>
    </html>
  );
}
