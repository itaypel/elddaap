"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Accessibility, RotateCcw, X } from "lucide-react";
import { type A11yPrefs, applyPrefs, defaultPrefs, readPrefs, savePrefs, textSizes, toggles } from "@/lib/a11y";
import { cx } from "./ui";
import { useT } from "@/lib/i18n/client";
import { LanguageInline } from "./language-switcher";

/* Tiny external store so every reader agrees and SSR renders the defaults. */
let current: A11yPrefs | null = null;
const listeners = new Set<() => void>();
const getSnapshot = () => (current ??= readPrefs());
const getServerSnapshot = () => defaultPrefs;
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
function update(next: A11yPrefs) {
  current = next;
  applyPrefs(next);
  savePrefs(next);
  listeners.forEach((fn) => fn());
}

const PANEL = "a11y-menu";

/**
 * Accessibility menu: a fixed tab on the screen edge that opens a panel of display
 * adjustments. It complements, and never replaces, the site's own conformance to IS 5568.
 */
export function AccessibilityMenu() {
  const t = useT();
  const prefs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const changed = JSON.stringify(prefs) !== JSON.stringify(defaultPrefs);
  const close = () => document.getElementById(PANEL)?.hidePopover();

  return (
    <div className="print:hidden">
      <button
        type="button"
        popoverTarget={PANEL}
        aria-label={t("תפריט נגישות")}
        title={t("תפריט נגישות")}
        className="fixed top-[38%] end-0 z-[55] grid h-11 w-9 place-items-center sm:h-12 sm:w-11 rounded-s-xl bg-accent text-white shadow-float hover:bg-accent-hover focus-visible:outline-offset-0"
      >
        <Accessibility aria-hidden className="size-5 sm:size-6" strokeWidth={2.2} />
      </button>

      <div
        id={PANEL}
        popover="auto"
        role="dialog"
        aria-labelledby="a11y-title"
        className="fixed inset-auto top-[8dvh] right-3 left-3 m-0 max-h-[84dvh] overflow-y-auto rounded-2xl border border-line bg-card p-4 text-ink shadow-float sm:start-auto sm:end-14 sm:w-[340px] [&:popover-open]:animate-rise"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="a11y-title" className="flex items-center gap-2 text-lg font-bold">
            <Accessibility aria-hidden className="size-5 text-accent-ink" />
            {t("תפריט נגישות")}
          </h2>
          <button type="button" onClick={close} className="-me-2 grid size-11 place-items-center rounded-full hover:bg-sunken" aria-label={t("סגירת תפריט הנגישות")}>
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <fieldset className="mt-3">
          <legend className="text-[15px] font-semibold">{t("גודל טקסט")}</legend>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {textSizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={prefs.text === s}
                onClick={() => update({ ...prefs, text: s })}
                className={cx(
                  "min-h-11 rounded-xl border text-[15px] font-semibold tabular",
                  prefs.text === s ? "border-accent bg-accent-soft text-accent-ink ring-1 ring-accent" : "border-line-strong hover:bg-sunken",
                )}
              >
                {s}%
              </button>
            ))}
          </div>
        </fieldset>

        <ul className="mt-4 flex flex-col gap-1.5">
          {toggles.map((tg) => {
            const on = prefs[tg.key];
            return (
              <li key={tg.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ ...prefs, [tg.key]: !on })}
                  className={cx(
                    "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-start",
                    on ? "border-accent bg-accent-soft" : "border-line hover:bg-sunken",
                  )}
                >
                  <span>
                    <span className="block text-[15px] font-semibold">{t(tg.label)}</span>
                    {tg.hint && <span className="block text-[13px] text-muted">{t(tg.hint)}</span>}
                  </span>
                  <span aria-hidden className={cx("relative h-6 w-10 shrink-0 rounded-full border-[1.5px] transition-colors", on ? "border-accent bg-accent" : "border-line-strong bg-card")}>
                    <span className={cx("absolute top-[1.5px] size-[18px] rounded-full transition-[inset-inline-start]", on ? "start-[18px] bg-white" : "start-[2px] bg-muted")} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <button
            type="button"
            disabled={!changed}
            onClick={() => update(defaultPrefs)}
            className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold text-accent-ink hover:underline disabled:text-subtle disabled:no-underline"
          >
            <RotateCcw aria-hidden className="size-4" />
            {t("איפוס הגדרות")}
          </button>
          <Link href="/info/accessibility" onClick={close} className="flex min-h-11 items-center px-2 text-[15px] font-semibold text-accent-ink hover:underline">
            {t("הצהרת נגישות")}
          </Link>
        </div>
        <p className="mt-1 text-[13px] text-muted">{t("ההגדרות נשמרות בדפדפן הזה בלבד.")}</p>
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-[15px] font-semibold">{t("שפה")}</p>
          <LanguageInline className="mt-1.5 -ms-1 flex-wrap" />
        </div>
      </div>
    </div>
  );
}
