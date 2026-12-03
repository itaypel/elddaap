"use client";

import { useId, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe } from "lucide-react";
import { type Locale, locales, localeNames, localeShort } from "@/lib/i18n/config";
import { saveLocale, useLocale, useT } from "@/lib/i18n/client";
import { cx } from "./ui";

function useSwitch() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const change = (l: Locale) => {
    saveLocale(l);
    start(() => router.refresh());
  };
  return { change, pending };
}

/** Globe button that opens a short list of languages. Used in headers. */
export function LanguageMenu({ className, popoverClassName = "top-16 end-4" }: { className?: string; popoverClassName?: string }) {
  const locale = useLocale();
  const t = useT();
  const id = `lang-${useId().replace(/:/g, "")}`;
  const { change, pending } = useSwitch();

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={t("שפה: {name}", { name: localeNames[locale] })}
        className={cx("flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-muted hover:bg-sunken hover:text-ink", pending && "opacity-60", className)}
      >
        <Globe aria-hidden className="size-[18px]" />
        <span>{localeShort[locale]}</span>
      </button>
      <div id={id} popover="auto" className={cx("fixed inset-auto m-0 w-48 rounded-2xl border border-line bg-card p-1.5 text-ink shadow-float [&:popover-open]:animate-rise", popoverClassName)}>
        <ul role="list" aria-label={t("בחירת שפה")}>
          {locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                lang={l}
                dir={l === "he" ? "rtl" : "ltr"}
                aria-current={l === locale ? "true" : undefined}
                onClick={() => {
                  document.getElementById(id)?.hidePopover();
                  if (l !== locale) change(l);
                }}
                className={cx("flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-[15px] hover:bg-sunken", l === locale && "font-bold text-accent-ink")}
              >
                {localeNames[l]}
                {l === locale && <Check aria-hidden className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** All three languages side by side. Used in the footer and side panels. */
export function LanguageInline({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useT();
  const { change, pending } = useSwitch();
  return (
    <div role="group" aria-label={t("בחירת שפה")} className={cx("inline-flex items-center gap-1", pending && "opacity-60", className)}>
      <Globe aria-hidden className="me-1 size-4 text-muted" />
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => l !== locale && change(l)}
          className={cx(
            "min-h-9 rounded-lg px-2.5 text-sm font-semibold transition-colors pointer-coarse:min-h-11",
            l === locale ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-sunken hover:text-ink",
          )}
        >
          {localeNames[l]}
        </button>
      ))}
    </div>
  );
}
