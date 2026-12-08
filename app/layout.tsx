import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import content from "@/data/content";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: content.site.pageTitle,
  description: `A birthday streaming special for ${content.site.recipientName}.`,
};

export const viewport: Viewport = {
  themeColor: "#141414",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#141414]">{children}</body>
    </html>
  );
}
