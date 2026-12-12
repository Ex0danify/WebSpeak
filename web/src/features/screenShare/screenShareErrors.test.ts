// Every code the gateway can send for a refused or failed screen share has a text.
import { describe, expect, it } from "vitest";
import { SCREEN_SHARE_ERROR_CODES } from "@protocol";
import { resolveText } from "@/shared/i18n/localizedText";
import { useI18n } from "@/shared/i18n/useI18n";
import { LANGUAGES } from "@/shared/i18n/languages";
import { translations } from "@/features/screenShare/i18n";
import { screenShareErrorMessage } from "@/features/screenShare/screenShareErrors";

describe("screen share error texts", () => {
  it.each(SCREEN_SHARE_ERROR_CODES)("%s has a text in every language", (code) => {
    const { key } = screenShareErrorMessage(code);
    expect(translations.en[key as string], `en ${key}`).toBeTruthy();
    expect(translations.de[key as string], `de ${key}`).toBeTruthy();
  });

  it("uses the detail variant only when the gateway sent a detail", () => {
    expect(screenShareErrorMessage("SCREEN_SHARE_JOIN_FAILED")).toEqual({ key: "err_SCREEN_SHARE_JOIN_FAILED" });
    expect(screenShareErrorMessage("SCREEN_SHARE_JOIN_FAILED", { detail: "no\nway" })).toEqual({
      key: "screenShareJoinFailedDetail",
      params: { detail: "no way" },
    });
    expect(screenShareErrorMessage("SCREEN_SHARE_NOT_FOUND", { detail: "ignored" })).toEqual({ key: "err_SCREEN_SHARE_NOT_FOUND" });
  });

  it("falls back to the generic text for an unknown code and renders without placeholders", () => {
    expect(screenShareErrorMessage("SOMETHING_NEW")).toEqual({ key: "screenShareOperationFailed" });
    const { setLanguage } = useI18n();
    for (const { code: language } of LANGUAGES) {
      setLanguage(language);
      for (const code of SCREEN_SHARE_ERROR_CODES)
        expect(resolveText(screenShareErrorMessage(code, { detail: "x" })), `${language} ${code}`).not.toMatch(/\{\{|^err_/);
    }
    setLanguage("en");
  });
});
