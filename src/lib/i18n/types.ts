export type Vars = Record<string, string | number>;
export type Entry = string | ((v: Vars) => string);
/**
 * [English, Russian, optional Hebrew override]. The Hebrew key itself is the Hebrew text, unless the
 * same Hebrew needs two translations: then the key gets a "|context" suffix and a Hebrew override.
 */
export type Pair = readonly [en: Entry, ru: Entry, he?: Entry];
export type Messages = Record<string, Pair>;

/** English plural: one / other. */
export const enPl = (n: number | string, one: string, other: string) => (Number(n) === 1 ? one : other);

/** Russian plural: 1 ребёнок, 2 ребёнка, 5 детей. */
export const ruPl = (n: number | string, one: string, few: string, many: string) => {
  const v = Math.abs(Number(n)) % 100;
  const d = v % 10;
  if (v > 10 && v < 20) return many;
  if (d === 1) return one;
  if (d >= 2 && d <= 4) return few;
  return many;
};
