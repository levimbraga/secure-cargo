import { cn } from "cn";
import { useTranslations } from "next-intl";

import { LanguagePill } from "@/components/language-switcher";
import { HideOnScroll } from "@/components/site/hide-on-scroll";
import { Mark } from "@/components/site/mark";
import { MobileMenu } from "@/components/site/mobile-menu";
import { SiteLinks } from "@/components/site/site-links";
import { pill } from "@/components/ui/pill";
import { Link } from "@/i18n/navigation";

/** The site's sections. No GitHub here (footer only). */
export function useSiteLinks() {
  const t = useTranslations("Nav");
  return [
    { href: "/#how-it-works", label: t("howItWorks") },
    { href: "/app/new", label: t("samples") },
    { href: "/app/examples", label: t("examples") },
    { href: "/methodology", label: t("methodology") },
  ];
}

/**
 * The site header on every page. Logo to `/`; sections in the center; the language and "See the
 * samples" on the right. Below 1024px: the logo and a menu button.
 */
export function SiteHeader() {
  const t = useTranslations("Nav");
  const links = useSiteLinks();

  return (
    <HideOnScroll className="bg-paper">
      <div className="wide">
        <div
          className="grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-4 md:px-8"
          data-testid="site-header"
        >
          <Link href="/" aria-label={t("home")} className="flex items-center gap-2 justify-self-start">
            <Mark className="size-5" />
            <span className="font-serif text-[1.375rem] leading-none tracking-[-0.01em]">{t("wordmark")}</span>
          </Link>

          <nav
            aria-label={t("sections")}
            className="hidden items-center gap-7 text-sm font-[450] lg:flex"
          >
            <SiteLinks links={links} />
          </nav>

          <div className="col-start-3 flex items-center gap-2 justify-self-end">
            <LanguagePill className="max-lg:hidden" />
            <Link href="/app/new" className={pill({ className: cn("ml-2 max-lg:hidden") })} data-testid="header-samples">
              {t("cta")}
            </Link>
            <MobileMenu className="lg:hidden" openLabel={t("openMenu")} closeLabel={t("closeMenu")} items={links}>
              <Link href="/app/new" className={pill()}>
                {t("cta")}
              </Link>
            </MobileMenu>
          </div>
        </div>
      </div>
    </HideOnScroll>
  );
}
