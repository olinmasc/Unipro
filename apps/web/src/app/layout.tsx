import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { GlobalExperienceShell } from "@/components/providers/GlobalExperienceShell";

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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://uniprofasteners.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Unipro Fasteners Pvt. Ltd. — Precision. Reliability. Engineering.",
    template: "%s | Unipro Fasteners Pvt. Ltd.",
  },
  description:
    "Manufacturers of stainless steel and high tensile industrial fasteners using multi-stage high-speed cold forging technology in Vasai East, Maharashtra.",
  openGraph: {
    type: "website",
    siteName: "Unipro Fasteners Pvt. Ltd.",
    title: "Unipro Fasteners Pvt. Ltd. — Precision. Reliability. Engineering.",
    description:
      "Stainless steel and high tensile cold-forged industrial fasteners (M3 × 8 to M16 × 150) with interactive 3D engineering inspection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Unipro Fasteners Pvt. Ltd. — Precision. Reliability. Engineering.",
    description:
      "Stainless steel and high tensile cold-forged industrial fasteners with interactive 3D engineering inspection.",
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Unipro Fasteners Pvt. Ltd.",
  alternateName: "AVS Fasteners",
  foundingDate: "2000",
  url: SITE_URL,
  email: "ufplalways@gmail.com",
  telephone: "+91-93236-18548",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "Gala 5 & 6, Ambaji Industrial Estate, Patel Wadi, Range Office",
    addressLocality: "Vasai East",
    addressRegion: "Maharashtra",
    postalCode: "401208",
    addressCountry: "IN",
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_JSON_LD),
          }}
        />
        <GlobalExperienceShell>{children}</GlobalExperienceShell>
      </body>
    </html>
  );
}
