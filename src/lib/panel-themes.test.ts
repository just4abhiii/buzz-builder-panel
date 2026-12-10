import { describe, expect, it } from "vitest";
import { PANEL_THEMES, hexToHsl, themeDestination, themeStyle } from "./panel-themes";

describe("panel theme registry", () => {
  it("provides twenty distinct visual layout systems", () => {
    expect(PANEL_THEMES).toHaveLength(20);
    expect(new Set(PANEL_THEMES.map((theme) => theme.slug)).size).toBe(20);
    expect(new Set(PANEL_THEMES.map((theme) => theme.label)).size).toBe(20);
    expect(new Set(PANEL_THEMES.map((theme) => `${theme.nav}:${theme.hero}:${theme.dash}`)).size).toBe(20);
    expect(new Set(PANEL_THEMES.map((theme) => `${theme.vars["--background"]}|${theme.vars["--primary"]}`)).size).toBe(20);
  });

  it("gives every theme the full colour token set", () => {
    const required = ["--background", "--foreground", "--card", "--card-foreground", "--primary", "--primary-foreground", "--accent", "--accent-foreground", "--muted", "--muted-foreground", "--border", "--secondary", "--secondary-foreground", "--input", "--ring", "--radius"];
    for (const theme of PANEL_THEMES) {
      for (const name of required) expect(theme.vars[name], `${theme.slug} ${name}`).toBeTruthy();
    }
  });

  it("converts custom hex colors to the project's HSL token format", () => {
    expect(hexToHsl("#ff0000")).toBe("0 100% 50%");
    expect(hexToHsl("invalid")).toBe("");
    const style = themeStyle(PANEL_THEMES[0], { primary: "#ff0000", accent: "" });
    expect(style["--primary"]).toBe("0 100% 50%");
  });
});

describe("theme selection", () => {
  it("keeps every theme on the main site", () => {
    for (const theme of PANEL_THEMES) {
      expect(themeDestination(theme.slug)).toBe(`/demo/${theme.slug}`);
    }
  });

  it("sends unknown themes back to the gallery", () => {
    expect(themeDestination("missing")).toBe("/themes");
  });
});
