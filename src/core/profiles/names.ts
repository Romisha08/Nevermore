// Name rules (REQ-P03-02, P03-03). Names stay on the device and are only ever
// rendered as plain text (REQ-P09-07).

export const MAX_NAME_LENGTH = 20;

export type NameCheck = "ok" | "empty" | "too-long" | "characters" | "taken";

/** Letters from any language (with combining marks), digits, spaces, hyphens and apostrophes. */
const ALLOWED = /^[\p{L}\p{M}\p{Nd} '\u2019-]+$/u;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{Nd}]/u;

/** Trim, collapse inner spaces and use the composed Unicode form. */
export function normaliseName(raw: string): string {
  return raw.normalize("NFC").trim().replace(/\s+/gu, " ");
}

/** Length in code points, not UTF-16 units (emoji are refused by ALLOWED anyway). */
export function nameLength(name: string): number {
  return Array.from(name).length;
}

function sameName(a: string, b: string): boolean {
  return a.toLocaleLowerCase() === b.toLocaleLowerCase();
}

/** Checks a raw name against the rules and the names already on the device. */
export function checkName(raw: string, existing: readonly string[]): NameCheck {
  const name = normaliseName(raw);
  if (name.length === 0) return "empty";
  if (nameLength(name) > MAX_NAME_LENGTH) return "too-long";
  if (!ALLOWED.test(name) || !HAS_LETTER_OR_DIGIT.test(name))
    return "characters";
  if (existing.some((other) => sameName(other, name))) return "taken";
  return "ok";
}
