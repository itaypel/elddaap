/**
 * Business details shown in the terms, privacy policy and accessibility statement.
 * Consumer-protection law requires the business name, ID number and an Israeli address
 * to be disclosed before a distance sale, and the accessibility regulations require a
 * named contact for accessibility requests. Fill every value that is still in [brackets];
 * until then the legal pages highlight it so it can't go live unnoticed.
 */
export const legal = {
  brand: "AllPlay",
  site: "elddaap.vercel.app",
  /** Legal owner of the site: company name or the licensed dealer's full name */
  entity: "[שם החברה או העוסק]",
  /** ח.פ. for a company, ע.מ. for a licensed dealer */
  entityId: "[ח.פ. / ע.מ.]",
  address: "[כתובת למשלוח דואר בישראל]",
  email: "[אימייל לפניות]",
  phone: "[טלפון לפניות]",
  /** Who answers accessibility requests (רכז/ת נגישות when one is appointed) */
  accessibility: {
    name: "[שם הממונה על הנגישות]",
    phone: "[טלפון]",
    email: "[אימייל]",
  },
  /** Who answers privacy requests (access, correction, deletion) */
  privacyEmail: "[אימייל לפניות פרטיות]",
  /** Dates each document was last reviewed, shown at the top of the page */
  updated: {
    terms: "12.11.2026",
    privacy: "12.11.2026",
    cancellation: "12.11.2026",
    accessibility: "12.11.2026",
  },
} as const;

export const isPlaceholder = (v: string) => v.startsWith("[");
