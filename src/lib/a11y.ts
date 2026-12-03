/**
 * Display preferences from the accessibility menu. Each one is a data attribute on <html>
 * (styled in globals.css), saved in localStorage and re-applied by an inline script in the
 * root layout before first paint, so a chosen setting never flashes off on load.
 */
export const A11Y_KEY = "hafilu-a11y";

export const textSizes = [100, 115, 130, 150] as const;
export type TextSize = (typeof textSizes)[number];

export const toggles = [
  { key: "contrast", label: "ניגודיות גבוהה", hint: "טקסט וקווי מתאר כהים וחדים יותר" },
  { key: "links", label: "הדגשת קישורים", hint: "קו תחתון ומסגרת לכל קישור" },
  { key: "font", label: "גופן קריא", hint: "גופן פשוט ומוכר במקום הגופן של האתר" },
  { key: "spacing", label: "ריווח טקסט", hint: "יותר רווח בין שורות, מילים ואותיות" },
  { key: "motion", label: "עצירת אנימציות", hint: "בלי תנועה ומעברים" },
  { key: "focus", label: "הדגשת פוקוס", hint: "מסגרת עבה סביב הרכיב שנבחר במקלדת" },
  { key: "cursor", label: "סמן עכבר גדול", hint: "" },
] as const;
export type ToggleKey = (typeof toggles)[number]["key"];

export type A11yPrefs = { text: TextSize } & Record<ToggleKey, boolean>;

export const defaultPrefs: A11yPrefs = {
  text: 100,
  contrast: false,
  links: false,
  font: false,
  spacing: false,
  motion: false,
  focus: false,
  cursor: false,
};

/** Writes prefs onto <html>. Kept dependency-free: the same logic runs in the inline script. */
export function applyPrefs(p: A11yPrefs) {
  const el = document.documentElement;
  if (p.text === 100) el.removeAttribute("data-a11y-text");
  else el.setAttribute("data-a11y-text", String(p.text));
  for (const t of toggles) el.toggleAttribute(`data-a11y-${t.key}`, p[t.key]);
}

export function readPrefs(): A11yPrefs {
  try {
    const raw = localStorage.getItem(A11Y_KEY);
    if (!raw) return defaultPrefs;
    const p = { ...defaultPrefs, ...JSON.parse(raw) } as A11yPrefs;
    if (!textSizes.includes(p.text)) p.text = 100;
    return p;
  } catch {
    return defaultPrefs;
  }
}

export function savePrefs(p: A11yPrefs) {
  try {
    localStorage.setItem(A11Y_KEY, JSON.stringify(p));
  } catch {
    /* private mode or blocked storage: the setting still applies for this visit */
  }
}

/** Inline script for <head>: restores saved prefs before the first paint. */
export const a11yBootScript = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_KEY)})||"{}"),e=document.documentElement;if(p.text&&p.text!==100)e.setAttribute("data-a11y-text",String(p.text));${JSON.stringify(
  toggles.map((t) => t.key),
)}.forEach(function(k){if(p[k])e.setAttribute("data-a11y-"+k,"")})}catch(_){}})();`;
