import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { SITE } from "@/data/site";
import { siteOrigin } from "@/lib/siteUrl";
import { themeInitScript } from "@/lib/themeScript";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: `${SITE.name} · ${SITE.role}`,
  description: "Mobile and full-stack developer in Lagos building React Native and Flutter apps, REST APIs and web interfaces.",
  openGraph: { title: `${SITE.name} · ${SITE.role}`, description: SITE.tagline, type: "website", url: siteOrigin() },
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${head.variable} ${body.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
      <body className="antialiased"><a href="#main" className="skip">Skip to content</a>{children}</body>
    </html>
  );
}
