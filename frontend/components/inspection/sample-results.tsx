"use client";

/**
 * `/app/new`: the sample inspections. Six real photographs of loads, each read, simulated in the
 * seven situations and fixed in advance (`public/demo/samples/`, built by
 * `backend/scripts/build_samples.py`). The page only ever reads those files: no account, no API,
 * no photo analysis. `?sample=<id>` opens one directly (the landing page's links).
 *
 * Switching country re-reads the rules stored with each battery; the physics does not change.
 * The stored fix is shown under every rule set, with its verdict under that rule set.
 */

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { pill } from "@/components/ui/pill";
import { type Country, useCountry } from "@/lib/country";
import { fetchSample, fetchSamples, type Sample, type SampleData } from "@/lib/inspection/samples";
import type { Plan } from "@/lib/inspection/types";
import { sizeOfGuess, styleOfGuess, type TruckChoice } from "@/lib/inspection/trucks";
import { verdictOf } from "@/lib/inspection/verdict";

import { ResultView } from "./result-view";

/** The stored fix, marked proven only when it is approved under the rules shown. */
function planUnder(sample: SampleData, country: Country): Plan | null {
  const plan = sample.plan;
  if (!plan) return null;
  const approved = plan.battery ? verdictOf({ ...plan.battery, country }).state === "approved" : false;
  return { ...plan, verified: Boolean(plan.verified) && approved };
}

/** The sample's truck as the truck cards name it (the result's summary shows it). */
function truckOf(sample: SampleData): TruckChoice | null {
  const size = sizeOfGuess(sample.truck.size);
  const style = sample.truck.style ?? styleOfGuess(sample.truck.body);
  return size && style ? { size, style } : null;
}

export function SampleResults() {
  const t = useTranslations("Samples");
  const flowT = useTranslations("Flow");
  const params = useSearchParams();
  const requested = params.get("sample");
  const [preferred] = useCountry();
  const [country, setCountry] = useState<Country | null>(null);
  const shownCountry = country ?? preferred;
  const [samples, setSamples] = useState<Sample[] | null>(null);
  const [open, setOpen] = useState<SampleData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchSamples()
      .then((list) => !cancelled && setSamples(list))
      .catch(() => !cancelled && setSamples([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const pick = useCallback((id: string) => {
    fetchSample(id)
      .then((data) => {
        setFailed(false);
        setOpen(data);
        window.scrollTo({ top: 0 });
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (requested) pick(requested);
  }, [requested, pick]);

  if (open) {
    const battery = { ...open.battery, country: shownCountry };
    return (
      <section aria-live="polite" data-testid="sample-result" data-sample={open.id}>
        <ResultView
          battery={battery}
          plan={planUnder(open, shownCountry)}
          country={shownCountry}
          onCountryChange={setCountry}
          sampleRuns={open.runs}
          truck={truckOf(open)}
          weightSource="invoice"
          illustrativeKg={open.weight_kg}
          analysis={open.analysis}
          links={open.perception.links ?? []}
          truckAssumed={Boolean(open.truck_assumed)}
        />
        <div className="mt-16 border-t border-hairline pt-6">
          <p className="type-body text-gray">{t("computed")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => setOpen(null)} className={pill({ variant: "secondary", className: "h-11 px-4" })} data-testid="all-samples">
              {t("back")}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="samples-title" data-testid="samples-page">
      <p className="type-label">{t("label")}</p>
      <h1 id="samples-title" className="type-hero mt-4 text-balance">
        {t("title")}
      </h1>
      <p className="type-body mt-3 max-w-[43rem] text-pretty">{t("intro")}</p>
      {failed && (
        <p role="alert" className="type-small mt-4 text-fail">
          {t("failed")}
        </p>
      )}
      {samples === null ? (
        <p className="type-small mt-10 text-gray">{flowT("loading")}</p>
      ) : (
        <SampleGrid samples={samples} onPick={pick} />
      )}
    </section>
  );
}

function SampleGrid({ samples, onPick }: { samples: Sample[]; onPick: (id: string) => void }) {
  const t = useTranslations("Flow");
  const pt = useLocale() === "pt-BR";
  return (
    <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="samples">
      {samples.map((sample) => (
        <li key={sample.id}>
          <button type="button" onClick={() => onPick(sample.id)} data-sample={sample.id} className="group block w-full text-left">
            {/* eslint-disable-next-line @next/next/no-img-element -- processed sample photograph */}
            <img
              src={sample.photos[0]?.path}
              alt=""
              width={sample.photos[0]?.width}
              height={sample.photos[0]?.height}
              loading="lazy"
              className="aspect-[3/2] w-full rounded object-cover"
            />
            <span className="mt-2 block font-[450] text-ink group-hover:underline">{pt ? sample.title_pt : sample.title}</span>
            <span className="type-small block text-gray">{pt ? sample.story_pt : sample.story}</span>
            <span className="type-label mt-1 block">
              {t("samples.credit", { photographer: sample.credit.photographer, source: sample.credit.source })}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
