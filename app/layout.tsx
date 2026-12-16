import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Optiference | Estimate LLM costs",
  description: "Estimate inference spending and compare lower-cost options for your LLM workloads.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scheme-dark bg-canvas text-ink antialiased`}
    >
      <body className="flex min-h-full flex-col font-(family-name:--font-geist-sans) **:focus-visible:outline-2 **:focus-visible:outline-offset-3 **:focus-visible:outline-accent">{children}</body>
    </html>
  );
}
