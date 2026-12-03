import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Unipro Fasteners Pvt. Ltd. — Precision. Reliability. Engineering.",
    template: "%s | Unipro Fasteners Pvt. Ltd.",
  },
  description:
    "Manufacturers of stainless steel and high tensile industrial fasteners using multi-stage high-speed cold forging technology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-charcoal font-body">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-charcoal focus:text-ink-on-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:rounded-[2px]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
