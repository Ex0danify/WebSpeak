import { afterEach } from "vitest";

// A Vue warning means a test or a component is set up wrongly, so it fails the test instead of scrolling by.
// A test that expects one replaces console.warn for itself.
const vueWarnings: string[] = [];
const warn = console.warn;
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === "string" && args[0].startsWith("[Vue warn]")) vueWarnings.push(args.map(String).join(""));
  else warn(...args);
};
afterEach(() => {
  const seen = vueWarnings.splice(0);
  if (seen.length) throw new Error(`Vue warned during this test\n${seen.join("\n")}`);
});
