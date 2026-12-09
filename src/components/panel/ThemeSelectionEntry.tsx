import { Palette } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

/** A route-shell entry point that leaves every existing RussianSMM page untouched. */
export default function ThemeSelectionEntry() {
  const { pathname } = useLocation();

  if (pathname === "/themes" || pathname.startsWith("/demo/")) return null;

  return (
    <Link
      to="/themes"
      aria-label="Select panel theme"
      className="fixed bottom-24 right-4 z-40 flex min-h-touch items-center gap-2 rounded-xl border-2 border-primary/20 bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg transition-opacity hover:opacity-90 sm:bottom-6"
    >
      <Palette className="size-4" aria-hidden="true" />
      <span>Select Theme</span>
    </Link>
  );
}
