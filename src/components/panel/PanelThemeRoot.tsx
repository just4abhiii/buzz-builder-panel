import { useEffect } from "react";
import { panelRootVars, type PanelTheme } from "@/lib/panel-themes";
import "./buzz-builder.css";
import "./pulse-neon.css";
import "./hype-brutal.css";
import "./reelz-sunset.css";
import "./midnight-signal.css";
import "./reference-three-themes.css";
import "./violet-aurora.css";
import "./ember-eclipse.css";

const FONT_LINK_ID = "panel-theme-fonts";
const STYLE_ID = "panel-theme-root-style";

// Scoped to a selected theme only, so the original RussianSMM look never changes.
const ROOT_CSS = `
html[data-panel-theme] body,
html[data-panel-theme] .font-sans { font-family: var(--panel-body), system-ui, sans-serif; }
html[data-panel-theme] h1,
html[data-panel-theme] h2,
html[data-panel-theme] h3,
html[data-panel-theme] h4,
html[data-panel-theme] .font-display { font-family: var(--panel-display), system-ui, sans-serif; }
`;

/**
 * Applies the selected theme to the whole document, so the real pages and
 * everything they open (menus, dialogs, side drawers) share one look.
 */
export default function PanelThemeRoot({ theme }: { theme: PanelTheme }) {
  useEffect(() => {
    const root = document.documentElement;
    const vars = panelRootVars(theme);
    for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
    root.dataset.panelTheme = theme.slug;

    let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = FONT_LINK_ID;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = theme.fonts.href;

    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = ROOT_CSS;
      document.head.appendChild(style);
    }

    return () => {
      for (const name of Object.keys(vars)) root.style.removeProperty(name);
      delete root.dataset.panelTheme;
      document.getElementById(FONT_LINK_ID)?.remove();
      document.getElementById(STYLE_ID)?.remove();
    };
  }, [theme]);

  return null;
}
