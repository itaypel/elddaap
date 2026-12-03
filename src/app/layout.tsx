import type { Metadata, Viewport } from "next";
import { Heebo, Roboto } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/brand";
import { SessionLoader } from "@/components/session";
import { AccessibilityMenu } from "@/components/a11y-menu";
import { a11yBootScript } from "@/lib/a11y";
import { I18nProvider } from "@/lib/i18n/client";
import { getLocale, getT } from "@/lib/i18n/server";
import { dirOf } from "@/lib/i18n/config";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  display: "swap",
});

/* Heebo has no Cyrillic. It is drawn from Roboto, so Russian pages use Roboto (see globals.css). */
const cyrillic = Roboto({
  subsets: ["cyrillic", "latin"],
  variable: "--font-cyrillic",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: {
      default: t("AllPlay — כל ההפעלות לילדים, במקום אחד"),
      template: "%s · AllPlay",
    },
    description: t("מוצאים מפעיל ליום הולדת, לבית הספר, לקייטנה או ליום משפחות. משווים מחירים, בודקים זמינות ושולחים בקשה בכמה דקות."),
    applicationName: "AllPlay",
    appleWebApp: { title: "AllPlay" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#18181d" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const t = await getT();
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${heebo.variable} ${cyrillic.variable}`} suppressHydrationWarning>
      <head>
        {/* Restores accessibility-menu choices before first paint */}
        <script dangerouslySetInnerHTML={{ __html: a11yBootScript }} />
      </head>
      <body className="min-h-dvh">
        <I18nProvider locale={locale}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[70] focus:rounded-xl focus:bg-contrast focus:px-4 focus:py-3 focus:text-on-contrast">
            {t("דילוג לתוכן")}
          </a>
          <AccessibilityMenu />
          <SessionLoader />
          {children}
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  );
}
