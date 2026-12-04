import type { Metadata, Viewport } from "next";
import { applyInitialTheme } from "@/lib/appearance";
import "./globals.css";

export const metadata: Metadata = {
  title: "FITTRACK — Your fitness, in focus",
  description: "A thoughtful personal fitness and health tracker.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyInitialTheme }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
