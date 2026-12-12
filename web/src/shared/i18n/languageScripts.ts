/** Scripts a language writes in besides Latin, which every language may use for names such as TeamSpeak. A language that is
 *  not listed writes in Latin only, so one in another script (Russian in Cyrillic) needs an entry here before it is added. */
const OWN_SCRIPTS: Record<string, readonly string[]> = {
  ja: ["Han", "Hiragana", "Katakana"],
  ko: ["Hangul", "Han"],
  zh: ["Han", "Bopomofo"],
};

/** Matches a character in a script the language does not write in (keyParity.test.ts, language matrix). Fullwidth forms such
 *  as the fullwidth comma count as Common in Unicode, so they are only accepted for a language that writes in Han. */
export function foreignScript(code: string): RegExp {
  const own = OWN_SCRIPTS[code.split("-")[0]!.toLowerCase()] ?? [];
  const allowed = ["Common", "Inherited", "Latin", ...own].map((script) => String.raw`\p{scx=${script}}`).join("");
  return new RegExp(own.includes("Han") ? `[^${allowed}]` : String.raw`[^${allowed}]|[\uff00-\uffef]`, "u");
}
