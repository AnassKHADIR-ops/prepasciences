import type { Metadata, Viewport } from "next";
import { Outfit, Inter, Geist_Mono } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7FA" },
    { media: "(prefers-color-scheme: dark)", color: "#070B14" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Plateforme d'Élite pour Étudiants en CPGE`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  keywords: [
    "CPGE Maroc",
    "Concours National Commun",
    "CNC",
    "Maths CPGE",
    "Physique-Chimie CPGE",
    "Professeur Agrégé",
    "MPSI",
    "PCSI",
    "MP MP*",
    "PSI",
    "PC",
    "TSI",
    "PT",
    "Annales CNC",
    "Centrale-Supélec",
    "Mines-Ponts",
    "CCINP",
    "X-ENS",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  openGraph: {
    title: `${SITE_NAME} | L'Excellence en CPGE Scientifique`,
    description:
      "Encadrement d'élite en Mathématiques et Physique-Chimie pour transformer vos révisions en réussite aux concours CPGE.",
    url: SITE_URL,
    siteName: "Prépasciences CPGE",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Prépasciences | L'Excellence en CPGE Scientifique",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | L'Excellence en CPGE Scientifique`,
    description:
      "Encadrement d'élite en Mathématiques et Physique-Chimie pour CPGE (MP/MP*, PSI, PC, TSI, PT).",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/logo-icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "Prépasciences CPGE",
      url: SITE_URL,
      logo: `${SITE_URL}/logo-icon.png`,
      description: SITE_DESCRIPTION,
      areaServed: ["MA", "FR"],
      sameAs: ["https://quiz.anasskhadir.com/"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Prépasciences",
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

import { Providers } from "@/components/Providers";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${outfit.variable} ${inter.variable} ${geistMono.variable} antialiased`}
    >
      <head>
        {/* Preconnect to WhatsApp for instant CTA response */}
        <link rel="preconnect" href="https://wa.me" />
        <link rel="dns-prefetch" href="https://wa.me" />

        {/* PWA Manifest & Icons */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/logo-icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

        {/* Données structurées JSON-LD (EducationalOrganization & WebSite) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
          }}
        />

        {/* Synchronous scroll restoration control (preserves native browser bfcache for instant Back/Forward) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if ('scrollRestoration' in history) {
                  history.scrollRestoration = 'manual';
                }
              } catch(e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F6F7FA] text-[#0F172A]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
