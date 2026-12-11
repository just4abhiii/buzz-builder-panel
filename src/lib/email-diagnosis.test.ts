import { describe, expect, it } from "vitest";
import { canDiagnose, redactEmailError, validateEmailError } from "../../supabase/functions/diagnose-email/contracts";

describe("admin email diagnosis", () => {
  it("allows only a signed-in admin", () => {
    expect(canDiagnose("admin-id", true)).toBe(true);
    expect(canDiagnose("user-id", false)).toBe(false);
    expect(canDiagnose(undefined, true)).toBe(false);
    expect(canDiagnose("user-id", "true")).toBe(false);
  });
  it("rejects blank error reports", () => {
    expect(validateEmailError("  ")).toBe("Enter an email delivery error.");
  });
  it("accepts 12000 characters and rejects 12001", () => {
    expect(validateEmailError("x".repeat(12000))).toBeNull();
    expect(validateEmailError("x".repeat(12001))).toBe("Email error must be 12,000 characters or fewer.");
  });
  it("removes recipient addresses and credentials before inference", () => {
    const text = redactEmailError("550 user@example.com api_key=private-value Bearer abc.def.ghi");
    expect(text).toBe("550 [REDACTED EMAIL] api_key=[REDACTED] Bearer [REDACTED]");
  });
});