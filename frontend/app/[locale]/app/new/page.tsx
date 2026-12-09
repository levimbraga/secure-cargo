import type { Metadata } from "next";
import { Suspense, use } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { SampleResults } from "@/components/inspection/sample-results";
import { SiteNav } from "@/components/site/site-nav";
import { routing } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/app/new">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Samples" });
  return { title: t("metaTitle"), description: t("intro") };
}

/** The sample inspections: results computed in advance, read from static files. */
export default function SamplesPage({ params }: PageProps<"/[locale]/app/new">) {
  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <SiteNav />
      <main className="col flex-1 pt-10 pb-24 md:pt-16 lg:max-w-[72rem]">
        <Suspense>
          <SampleResults />
        </Suspense>
      </main>
    </>
  );
}
