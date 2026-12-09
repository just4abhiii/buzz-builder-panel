import { describe, expect, it } from "vitest";
import { PANEL_THEMES, demoThemeFromHost, hexToHsl, themeDestination, themeStyle } from "./panel-themes";

describe("panel theme registry", () => {
  it("provides six distinct visual layout systems", () => {
    expect(PANEL_THEMES).toHaveLength(6);
    expect(new Set(PANEL_THEMES.map((theme) => theme.slug)).size).toBe(6);
    expect(new Set(PANEL_THEMES.map((theme) => `${theme.nav}:${theme.hero}:${theme.dash}`)).size).toBe(6);
  });

  it("converts custom hex colors to the project's HSL token format", () => {
    expect(hexToHsl("#ff0000")).toBe("0 100% 50%");
    expect(hexToHsl("invalid")).toBe("");
    const style = themeStyle(PANEL_THEMES[0], { primary: "#ff0000", accent: "" });
    expect(style["--primary"]).toBe("0 100% 50%");
  });
});

describe("theme subdomain routing", () => {
  it("resolves only registered theme subdomains", () => {
    expect(demoThemeFromHost("ORBIT-CLEAN.russiansmmpanel.com:443")).toBe("orbit-clean");
    expect(demoThemeFromHost("russiansmmpanel.com")).toBeNull();
    expect(demoThemeFromHost("www.russiansmmpanel.com")).toBeNull();
    expect(demoThemeFromHost("unknown.russiansmmpanel.com")).toBeNull();
    expect(demoThemeFromHost("orbit-clean.example.com")).toBeNull();
  });

  it("changes subdomains on the production domain", () => {
    expect(themeDestination("pulse-neon", "russiansmmpanel.com", "https:")).toBe("https://pulse-neon.russiansmmpanel.com/");
    expect(themeDestination("royal-gold", "orbit-clean.russiansmmpanel.com", "https:")).toBe("https://royal-gold.russiansmmpanel.com/");
  });

  it("uses local preview routes outside the production domain", () => {
    expect(themeDestination("orbit-clean", "localhost:8080", "http:")).toBe("/demo/orbit-clean");
    expect(themeDestination("missing", "localhost:8080", "http:")).toBe("/themes");
  });
});
