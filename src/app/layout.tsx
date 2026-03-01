import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PolyShit | Prediction Market News",
  description: "Real-time aggregation of high-conviction prediction market outcomes. When markets speak with 90%+ certainty, we broadcast.",
  keywords: ["prediction markets", "polymarket", "kalshi", "crypto", "news", "forecasting"],
  openGraph: {
    title: "PolyShit | Prediction Market News",
    description: "Real-time aggregation of high-conviction prediction market outcomes",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PolyShit",
    description: "High-conviction prediction market news",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background`}>
        <SessionProvider>
          {children}
          <Toaster position="bottom-right" richColors />
        </SessionProvider>
      </body>
    </html>
  );
}
