import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "./oauth-return-path";

describe("oauthReturnPath", () => {
  it("preserves a complete consent URL", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc#details"))
      .toBe("/.lovable/oauth/consent?authorization_id=abc#details");
  });

  it("rejects external, network-path and backslash redirects", () => {
    expect(oauthReturnPath("https://outside.invalid/path")).toBe("/");
    expect(oauthReturnPath("//outside.invalid/path")).toBe("/");
    expect(oauthReturnPath("/\\outside.invalid/path")).toBe("/");
  });

  it("rejects control characters and non-string input", () => {
    expect(oauthReturnPath("/safe\n//outside.invalid")).toBe("/");
    expect(oauthReturnPath(null)).toBe("/");
  });
});
