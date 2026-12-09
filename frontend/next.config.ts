import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/**
 * The site is a static showcase since December 2026: no sign-in, no photo analysis, no API. The
 * pages that needed an account, the API or storage are gone; their addresses lead to the gallery
 * (or the home page), so old links and the certificates' QR codes still land somewhere.
 */
const REMOVED_APP_PAGES = [
  "/app",
  "/app/sign-in/:path*",
  "/app/sign-up/:path*",
  "/app/admin/:path*",
  "/app/org/:path*",
  "/app/trucks",
  "/app/inspection",
  "/app/share",
  "/app/certificate",
  "/app/explorer",
];
const REMOVED_SITE_PAGES = ["/contact", "/verify/:path*", "/verify"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // A build restored from Vercel's cache once shipped new HTML with the previous stylesheet.
    // Builds here take seconds, so always start cold.
    turbopackFileSystemCacheForBuild: false,
  },
  async redirects() {
    const both = (path: string) => [path, `/pt-BR${path}`];
    return [
      ...REMOVED_APP_PAGES.flatMap(both).map((source) => ({
        source,
        destination: source.startsWith("/pt-BR") ? "/pt-BR/app/examples" : "/app/examples",
        permanent: false,
      })),
      ...REMOVED_SITE_PAGES.flatMap(both).map((source) => ({
        source,
        destination: source.startsWith("/pt-BR") ? "/pt-BR" : "/",
        permanent: false,
      })),
    ];
  },
  async headers() {
    return [
      {
        // MuJoCo WebAssembly lives under its version number, so a copy never changes.
        source: "/mujoco/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    // Serve files as they are: Vercel's free plan caps image transformations. The landing page's
    // images in `public/media/` are already sized and compressed for their slots.
    unoptimized: true,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
