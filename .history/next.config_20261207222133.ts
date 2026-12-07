import type { NextConfig } from "next";

/**
 * Report-Only CSP — observe violations without blocking.
 * Allowlist covers Meta Pixel, Booksy widget, Mapbox tiles/API, Next runtime.
 * Tighten / switch to enforcing after a clean report week in production.
 */
const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
  "default-src 'self'",
  [
    "script-src",
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    "https://connect.facebook.net",
    "https://booksy.com",
    "https://*.booksy.com",
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://googleads.g.doubleclick.net",
    "https://www.googleadservices.com",
  ].join(" "),
  ["style-src", "'self'", "'unsafe-inline'", "https://api.mapbox.com"].join(
    " ",
  ),
  [
    "img-src",
    "'self'",
    "data:",
    "blob:",
    "https:",
  ].join(" "),
  ["font-src", "'self'", "data:"].join(" "),
  [
    "connect-src",
    "'self'",
    "https://graph.facebook.com",
    "https://www.facebook.com",
    "https://connect.facebook.net",
    "https://*.mapbox.com",
    "https://api.mapbox.com",
    "https://events.mapbox.com",
    "https://booksy.com",
    "https://*.booksy.com",
    "https://www.google-analytics.com",
    "https://analytics.google.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://www.googletagmanager.com",
    "https://www.google.com",
    "https://googleads.g.doubleclick.net",
    "https://stats.g.doubleclick.net",
    "https://www.googleadservices.com",
  ].join(" "),
  [
    "frame-src",
    "https://booksy.com",
    "https://*.booksy.com",
    "https://www.facebook.com",
    "https://www.googletagmanager.com",
  ].join(" "),
  ["worker-src", "'self'", "blob:"].join(" "),
  ["media-src", "'self'", "blob:"].join(" "),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** Tree-shake lucide / motion barrel imports — smaller client chunks. */
const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "motion/react"],
  },
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/favicon/favicon.ico",
        permanent: true,
      },
      /* Google Ads vanity URLs → canonical service landing (query preserved). */
      {
        source: "/prostowanie-felg",
        destination: "/services/wheel-straightening",
        permanent: true,
      },
      {
        source: "/pl/prostowanie-felg",
        destination: "/services/wheel-straightening",
        permanent: true,
      },
      {
        source: "/ru/pravka-diskov",
        destination: "/ru/services/wheel-straightening",
        permanent: true,
      },
      {
        source: "/pravka-diskov",
        destination: "/ru/services/wheel-straightening",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy-Report-Only",
            value: CONTENT_SECURITY_POLICY_REPORT_ONLY,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
