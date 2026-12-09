import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

// Locale prefix only (`/pt-BR/...`). The site sets no cookies of its own: no sign-in, and no
// country guess from the visitor's IP (everyone starts with Brazil's rules and can switch).
export default createMiddleware(routing);

export const config = {
  // Every pathname except Next.js internals, Vercel internals and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
