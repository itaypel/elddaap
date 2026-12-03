"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Trophy,
  WandSparkles,
  FlaskConical,
  Palette,
  Castle,
  Droplets,
  PawPrint,
  Smile,
  Tent,
  Truck,
  CheckCircle2,
  X,
} from "lucide-react";
import { type CategoryId, categoryById } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n/client";
import { cx } from "./ui";

/** The AllPlay mark: the app icon beside the wordmark in the logo's colors. */
export function Logo({ badge, href = "/", inverted }: { badge?: string; href?: string; inverted?: boolean }) {
  const t = useT();
  return (
    <Link href={href} className="flex min-h-11 items-center gap-2.5 rounded-lg" aria-label={`AllPlay${badge ? ` · ${badge}` : ""} — ${t("לעמוד הבית")}`}>
      <Image src="/brand/allplay-icon-96.png" alt="" width={36} height={36} priority className="size-9 shrink-0 drop-shadow-[0_1px_1px_rgb(0_0_0/0.12)]" />
      <Wordmark inverted={inverted} />
      {badge && (
        <span className={cx("rounded-md px-2 py-0.5 text-xs font-bold", inverted ? "bg-white text-[#16161a]" : "bg-contrast text-on-contrast")}>{badge}</span>
      )}
    </Link>
  );
}

/** ALLPLAY in the logo's letter colors. Always left-to-right, whatever the page direction. */
export function Wordmark({ inverted, className }: { inverted?: boolean; className?: string }) {
  return (
    <span dir="ltr" aria-hidden className={cx("text-xl font-black tracking-tight", className)}>
      <span className={inverted ? "text-white" : "text-[#0b4ea2] dark:text-[#5aa2ff]"}>ALL</span>
      <span className="text-[#f26b1d]">P</span>
      <span className="text-[#f5b400]">L</span>
      <span className="text-[#1e9bef]">A</span>
      <span className="text-[#3dae4f]">Y</span>
    </span>
  );
}

const icons: Record<CategoryId, typeof Trophy> = {
  sport: Trophy,
  magic: WandSparkles,
  science: FlaskConical,
  art: Palette,
  inflatables: Castle,
  water: Droplets,
  animals: PawPrint,
  characters: Smile,
  equipment: Tent,
  mobile: Truck,
};

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  const Icon = icons[id];
  return <Icon aria-hidden className={className} strokeWidth={1.8} />;
}

/** A tinted media tile standing in for operator photos; color encodes category. */
export function OperatorMedia({
  category,
  className,
  label,
  iconClassName = "size-10",
  src,
  children,
}: {
  category: CategoryId;
  className?: string;
  label?: string;
  iconClassName?: string;
  /** A real photo; without one the category tint and icon stand in. */
  src?: string | null;
  children?: React.ReactNode;
}) {
  const c = categoryById[category];
  return (
    <div
      className={cx("tint relative grid place-items-center overflow-hidden", className)}
      style={{ "--tint": c.tint, "--hue": c.hue } as React.CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span style={{ color: c.hue }} className="opacity-80">
          <CategoryIcon id={category} className={iconClassName} />
        </span>
      )}
      {children}
    </div>
  );
}

export function Toaster() {
  const t = useT();
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-8">
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cx(
            "animate-rise pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold shadow-float",
            item.tone === "danger" ? "bg-danger text-white" : "bg-contrast text-on-contrast",
          )}
        >
          {item.tone !== "danger" && <CheckCircle2 aria-hidden className="size-5 shrink-0 text-[#5fd09a]" />}
          <span>{t(item.text)}</span>
          <button type="button" onClick={() => dismiss(item.id)} className="-me-1 grid size-8 place-items-center rounded-lg opacity-70 hover:opacity-100" aria-label={t("סגירה")}>
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
