import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf.js (extraction de texte serveur pour la recherche de pages de l'agent
  // IA) doit rester externe au bundle : imports dynamiques Node uniquement.
  serverExternalPackages: ["pdfjs-dist"],
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
      {
        source: "/:all*(svg|jpg|png|webp|avif|woff2|woff)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/frames/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/app",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/apps",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/physique",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/pc",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/prof",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/prof-physique",
        destination: "/eddams",
        permanent: false,
      },
      {
        source: "/hassan-eddams",
        destination: "/eddams",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
