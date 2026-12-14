import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { assessment } from "@/config/assessment";

// Self-hosted (no build-time call to Google Fonts).
const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${assessment.brand.productName} — Know where you stand`,
    template: `%s · ${assessment.brand.productName}`,
  },
  description:
    "A free 12-question assessment that places your company in one of 10 culture archetypes, with an honest diagnosis and clear next steps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
