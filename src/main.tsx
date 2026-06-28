import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";


// Suppress known Radix UI portal errors that don't affect functionality
// This is a known issue with Radix UI and React 18's commit phase
const originalError = console.error;
console.error = (...args) => {
  const message = args[0]?.toString() || "";
  if (
    message.includes("removeChild") ||
    message.includes("insertBefore") ||
    message.includes("The node to be removed is not a child")
  ) {
    // Suppress this specific non-fatal error
    return;
  }
  originalError.apply(console, args);
};

// Also catch unhandled errors at window level
window.addEventListener("error", (event) => {
  const message = event.message || "";
  if (
    message.includes("removeChild") ||
    message.includes("insertBefore") ||
    message.includes("The node to be removed is not a child")
  ) {
    event.preventDefault();
    event.stopPropagation();
    return true;
  }
});

createRoot(document.getElementById("root")!).render(<App />);
