import type { NextConfig } from "next";

const csp: Record<string, string> = {
  "default-src": "'self'",
  // static html can't carry a nonce, so inline stays allowed; wasm decodes the hero model
  "script-src": "'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src": "'self' 'unsafe-inline'",
  "font-src": "'self'",
  "img-src": "'self' data: blob: https://img.shields.io",
  "connect-src": "'self' blob: https://firestore.googleapis.com https://api.emailjs.com",
  "worker-src": "'self' blob:",
  "frame-src": "'self'",
  "object-src": "'none'",
  "base-uri": "'none'",
  "form-action": "'self'",
};

// vercel's comment toolbar, on previews only
const previewExtras: Record<string, string> = {
  "script-src": "https://vercel.live",
  "style-src": "https://vercel.live",
  "font-src": "https://vercel.live https://assets.vercel.com",
  "img-src": "https://vercel.live https://vercel.com",
  "connect-src": "https://vercel.live wss://ws-us3.pusher.com",
  "frame-src": "https://vercel.live",
};

// react rebuilds error stacks with eval in dev, and analytics loads its debug script
const devExtras: Record<string, string> = {
  "script-src": "'unsafe-eval' https://va.vercel-scripts.com",
};

const extras =
  process.env.VERCEL_ENV === "preview"
    ? previewExtras
    : process.env.NODE_ENV === "development"
      ? devExtras
      : {};

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: Object.entries(csp)
      .map(([directive, sources]) => [directive, sources, extras[directive]].filter(Boolean).join(" "))
      .join("; "),
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // no x-frame-options or frame-ancestors: the site is intentionally embeddable
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  typedRoutes: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90], // 90 for the about portrait; next 16 gates non-default quality behind this allowlist
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      // temporary: these projects are parked, not removed
      { source: "/projects/:slug(axelot|securebank)", destination: "/projects", permanent: false },
    ];
  },
  async headers() {
    // changed files need a new name; ?v= also works for direct urls, but next/image rejects it
    const immutable = {
      key: "Cache-Control",
      value: "public, max-age=31536000, immutable",
    };
    const daily = { key: "Cache-Control", value: "public, max-age=86400" };
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/assets/:path*", headers: [immutable] },
      { source: "/models/:path*", headers: [immutable] },
      {
        // pdfs keep stable share-link names, so a short ttl over immutable
        source: "/:file*.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, must-revalidate",
          },
        ],
      },
      { source: "/og-image.png", headers: [daily] },
      // the browser asks for these two again on every client navigation
      { source: "/icon.svg", headers: [daily] },
      { source: "/manifest.webmanifest", headers: [daily] },
    ];
  },
};

export default nextConfig;
