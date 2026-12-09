import { use } from "react";
import { Camera, FileCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { hasLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { ExampleClip } from "@/components/app/example-clip";
import { RevealOnScroll } from "@/components/landing/reveal-on-scroll";
import { ResultPreview } from "@/components/landing/result-preview";
import { Scenarios } from "@/components/landing/scenarios";
import { TypedSubtitle } from "@/components/landing/typed-subtitle";
import { SiteNav } from "@/components/site/site-nav";
import { pill } from "@/components/ui/pill";
import { SectionLabel } from "@/components/ui/section-label";
import { VerdictBadge } from "@/components/ui/verdict-badge";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { VARIANTS } from "@/lib/demo";
import { demoSummary } from "@/lib/demo-summaries";
import heroPhoto from "@/public/media/hero.webp";

/** How it works, in the order the driver lives it. */
const STEPS = [
  { id: "photo", icon: Camera },
  { id: "result", icon: ShieldCheck },
  { id: "fix", icon: FileCheck },
] as const;

/** The three rule sets a load can be checked against. */
const RULES = ["br", "us", "eu"] as const;

/** The gallery example the simulation section plays, as loaded and fixed. */
const CLIP_EXAMPLE = "emergency-braking";

/**
 * The landing page tells the product story in order: the samples, how it works, what the result
 * looks like, the simulation behind it (clips of a gallery example), the three rule sets and the
 * examples gallery. Since December 2026 the site is a static showcase: everything it shows was
 * computed in advance, and nothing on it signs anyone in, reads a photo or calls an API.
 * The stats row stays out until the numbers have sources.
 */
export default function LandingPage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = useTranslations("Landing");
  const scenario = useTranslations("Scenario");
  const gallery = useTranslations("Gallery");
  const clipSummary = demoSummary(CLIP_EXAMPLE);
  const clipTitle = scenario(`titles.${CLIP_EXAMPLE}`);

  return (
    <>
      <SiteNav />
      <RevealOnScroll />

      <main className="flex-1">
        {/* 1. Hero: the sample inspections, computed in advance. */}
        <section className="col pt-14 md:pt-20">
          <h1 className="type-hero text-balance">{t("hero.title")}</h1>
          <TypedSubtitle text={t("hero.subtitle")} className="type-hero-sub mt-4 max-w-[34rem] text-pretty" />
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link href="/app/new" className={pill()} data-testid="see-samples">
              {t("hero.primary")}
            </Link>
            <Link href="/#how-it-works" className={pill({ variant: "secondary" })}>
              {t("hero.secondary")}
            </Link>
          </div>
          <p className="type-small mt-3 text-gray">{t("hero.note")}</p>
        </section>

        <div className="wide mt-12 md:mt-20">
          <div className="relative aspect-[1136/456] overflow-hidden rounded bg-ink">
            <Image
              src={heroPhoto}
              alt={t("hero.photoAlt")}
              fill
              // The largest element above the fold: fetch it first.
              fetchPriority="high"
              loading="eager"
              placeholder="blur"
              sizes="(min-width: 1168px) 1136px, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* 2. How it works: photo → result → fix and proof. */}
        <section id="how-it-works" className="col mt-20 scroll-mt-20 md:mt-28" data-reveal>
          <SectionLabel>{t("steps.label")}</SectionLabel>
          <h2 className="type-heading mt-5 max-w-[30rem] text-balance">{t("steps.title")}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map(({ id, icon: Icon }, index) => (
              <li key={id} className="flex gap-4 md:flex-col md:gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded bg-surface">
                  <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-medium text-ink">
                    <span className="type-label mr-2 text-gray">{index + 1}</span>
                    {t(`steps.items.${id}.title`)}
                  </h3>
                  <p className="type-body mt-1 text-[0.9375rem]">{t(`steps.items.${id}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. The result: three states, the same everywhere. */}
        <section id="result" className="col mt-24 scroll-mt-20 md:mt-28" data-reveal>
          <SectionLabel>{t("result.label")}</SectionLabel>
          <h2 className="type-heading mt-5 max-w-[30rem] text-balance">{t("result.title")}</h2>
          <p className="type-body mt-5">{t("result.body")}</p>
          <ResultPreview />
        </section>

        {/* 4. The simulation behind the verdict: a gallery example as loaded and fixed. */}
        <section className="col mt-24 md:mt-28" data-reveal>
          <SectionLabel>{t("simulation.label")}</SectionLabel>
          <h2 className="type-heading mt-5 max-w-[30rem] text-balance">{t("simulation.title")}</h2>
          <p className="type-body mt-5">{t("simulation.body")}</p>
          <div className="mt-10 grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2">
            {VARIANTS.map((variant) => {
              const status = clipSummary.runs[variant].verdict.status;
              const name = gallery(variant === "as_loaded" ? "asLoaded" : "fixed");
              return (
                <figure key={variant} className="min-w-0">
                  <ExampleClip
                    clip={`/demo/clips/${CLIP_EXAMPLE}.${variant}`}
                    href={`/app/lab/${CLIP_EXAMPLE}?variant=${variant}`}
                    label={gallery("clip.alt", { title: clipTitle, variant: name })}
                    linkLabel={gallery("clip.openName", { title: clipTitle, variant: name })}
                  />
                  <figcaption className="mt-2.5">
                    <VerdictBadge verdict={status === "pass" ? "pass" : "fail"}>
                      {name} · {scenario(`verdict.${status}`)}
                    </VerdictBadge>
                    <span className="type-small mt-1.5 block text-pretty text-ink">
                      {scenario(`sentences.${CLIP_EXAMPLE}.${variant}`)}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <p className="type-small mt-5 text-gray">
            {t("simulation.caption", { event: scenario(`events.${CLIP_EXAMPLE}`, { speed: clipSummary.event.speed_kmh }) })}{" "}
            <Link href={`/app/scenarios/${CLIP_EXAMPLE}`} className="text-ink underline underline-offset-4">
              {t("simulation.link")}
            </Link>
          </p>
        </section>

        {/* 5. The rule sets: Brazil, the US, the EU. */}
        <section id="rules" className="col mt-24 scroll-mt-20 md:mt-28" data-reveal>
          <SectionLabel>{t("rules.label")}</SectionLabel>
          <h2 className="type-heading mt-5 max-w-[30rem] text-balance">{t("rules.title")}</h2>
          <p className="type-body mt-5">{t("rules.body")}</p>
          <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {RULES.map((id) => (
              <li key={id}>
                <h3 className="font-medium text-ink">{t(`rules.items.${id}.title`)}</h3>
                <p className="type-body mt-1 text-[0.9375rem]">{t(`rules.items.${id}.body`)}</p>
              </li>
            ))}
          </ul>
          <p className="type-small mt-8">
            <Link href="/rules" className="text-ink underline underline-offset-4">
              {t("rules.link")}
            </Link>
          </p>
        </section>

        {/* 6. The examples gallery. */}
        <section id="scenarios" className="wide mt-24 scroll-mt-20 md:mt-32" data-reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="type-heading">{t("scenarios.title")}</h2>
              <p className="type-body mt-2 max-w-[28rem]">{t("scenarios.lead")}</p>
            </div>
            <Link href="/app/examples" className={pill({ variant: "secondary", className: "max-md:w-full" })}>
              {t("scenarios.cta")}
            </Link>
          </div>
          <Scenarios />
        </section>
      </main>
    </>
  );
}
