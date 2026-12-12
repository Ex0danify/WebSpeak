// Every code the gateway can put in front of a user has a text in every language.
import { describe, expect, it } from "vitest";
import {
  BRIDGE_CONNECTION_FAILURE_CODES,
  CLIENT_CONNECTION_FAILURE_CODES,
  COMMAND_ERROR_CODES,
  JOIN_TICKET_ERROR_CODES,
  SCREEN_SHARE_ERROR_CODES,
} from "@protocol";
import { translations } from "@/features/session/i18n";
import {
  GATEWAY_CLOSE_CODE_CODES,
  JOIN_TICKET_CODES,
  OPERATION_ERROR_CODES,
  closeErrorCode,
  connectionFailureMessage,
  joinTicketReason,
  protocolErrorMessage,
} from "@/features/session/connectionMessages";
import { CONNECTION_FAILURE_CODES, errorKey } from "@/features/session/sessionErrors";
import { resolveText } from "@/shared/i18n/localizedText";
import { useI18n } from "@/shared/i18n/useI18n";
import { LANGUAGES } from "@/shared/i18n/languages";

function expectKey(key: string) {
  expect(translations.en[key], `en ${key}`).toBeTruthy();
  expect(translations.de[key], `de ${key}`).toBeTruthy();
}

describe("error code completeness", () => {
  it.each([
    ["connection failure codes", CLIENT_CONNECTION_FAILURE_CODES],
    ["bridge connection failure codes", BRIDGE_CONNECTION_FAILURE_CODES],
    ["gateway close codes", Object.values(GATEWAY_CLOSE_CODE_CODES)],
  ])("explains every one of the %s", (_name, codes: readonly string[]) => {
    for (const code of codes) {
      expect(CONNECTION_FAILURE_CODES.has(code), code).toBe(true);
      expectKey(errorKey(code) as string);
    }
  });

  it("explains every code a command refusal can carry", () => {
    for (const code of COMMAND_ERROR_CODES) {
      const { key } = protocolErrorMessage(code, "");
      expect(key, code).not.toMatch(/Unknown/);
      expectKey(key as string);
    }
  });

  it("explains every join-ticket refusal", () => {
    for (const code of JOIN_TICKET_ERROR_CODES) {
      const { key } = joinTicketReason(code);
      expect(key, code).not.toBe("connectionFailedUnknown");
      expectKey(key as string);
    }
    for (const code of JOIN_TICKET_CODES) expectKey(errorKey(code, "joinErr") as string);
  });

  it("has a key behind every code the web side lists", () => {
    for (const code of CONNECTION_FAILURE_CODES) expectKey(errorKey(code) as string);
    // The screen share codes have their texts in the screen share catalog, screenShareErrors.test.ts checks those.
    const screenShareCodes = new Set<string>(SCREEN_SHARE_ERROR_CODES);
    for (const code of OPERATION_ERROR_CODES) {
      if (!screenShareCodes.has(code)) expectKey(protocolErrorMessage(code, "").key as string);
    }
  });

  it("maps every close code to a code with a text", () => {
    for (const closeCode of Object.keys(GATEWAY_CLOSE_CODE_CODES).map(Number)) {
      expectKey(connectionFailureMessage(closeErrorCode(closeCode)).key as string);
    }
  });

  it("renders in every language without a placeholder left over", () => {
    const { setLanguage } = useI18n();
    for (const { code: language } of LANGUAGES) {
      setLanguage(language);
      for (const code of CONNECTION_FAILURE_CODES) {
        const rendered = resolveText(connectionFailureMessage(code));
        expect(rendered, `${language} ${code}`).not.toMatch(/\{\{|^err_/);
      }
      expect(resolveText(connectionFailureMessage("WEIRD", "detail"))).toContain("WEIRD");
      expect(resolveText(connectionFailureMessage("WEIRD", "detail"))).toContain("detail");
    }
    setLanguage("en");
  });
});
