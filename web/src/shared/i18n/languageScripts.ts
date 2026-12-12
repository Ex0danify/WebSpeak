// Script codes that stand for several Unicode scripts. Every other ISO 15924 code (Cyrl, Arab, Grek ...) is one itself.
const COMBINED: Record<string, readonly string[]> = {
  Hans: ["Hani"],
  Hant: ["Hani", "Bopo"],
  Hanb: ["Hani", "Bopo"],
  Jpan: ["Hani", "Hira", "Kana"],
  Kore: ["Hang", "Hani"],
};

/** The usual script for the code, so a new language needs no entry anywhere: `ru` is Cyrillic, `sr-Latn` is Latin. A code
 *  Intl knows nothing about writes in Latin only. */
function ownScripts(code: string): readonly string[] {
  const script = new Intl.Locale(code).maximize().script;
  return script ? (COMBINED[script] ?? [script]) : [];
}

/** Matches a character in a script the language does not write in (keyParity.test.ts, language matrix). Every language may
 *  use Latin, for names such as TeamSpeak. Fullwidth forms such as the fullwidth comma count as Common in Unicode, so they are
 *  only accepted for a language that writes in Han. */
export function foreignScript(code: string): RegExp {
  const own = ownScripts(code);
  const allowed = ["Common", "Inherited", "Latin", ...own].map((script) => String.raw`\p{scx=${script}}`).join("");
  return new RegExp(own.includes("Hani") ? `[^${allowed}]` : String.raw`[^${allowed}]|[\uff00-\uffef]`, "u");
}
