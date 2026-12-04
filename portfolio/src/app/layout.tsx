import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { SITE } from "@/data/site";
import { siteOrigin } from "@/lib/siteUrl";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: `${SITE.name} · Software Engineer`,
  description: "Backend-leaning full-stack engineer in Lagos building scalable APIs, mobile apps and web interfaces.",
  openGraph: { title: `${SITE.name} · Software Engineer`, description: SITE.tagline, type: "website", url: siteOrigin() },
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body className="antialiased"><a href="#main" className="skip">Skip to content</a>{children}</body>
    </html>
  );
}
