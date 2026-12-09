import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { PageContent } from "@/lib/page-content";

const read = (path: string) => JSON.parse(readFileSync(join(import.meta.dirname, "..", path), "utf8")) as Record<string, unknown>;
const pages = { en: read("messages/pages/en.json"), "pt-BR": read("messages/pages/pt-BR.json") } as Record<string, Record<string, PageContent>>;

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  return typeof value;
}

describe("long-form pages", () => {
  it("have the same structure in English and Portuguese", () => {
    expect(shape(pages["pt-BR"])).toEqual(shape(pages.en));
  });

  it("publish no email address", () => {
    for (const locale of ["en", "pt-BR"]) {
      const text = JSON.stringify(pages[locale]);
      expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
    }
  });
});
