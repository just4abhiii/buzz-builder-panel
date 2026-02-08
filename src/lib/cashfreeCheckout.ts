type CashfreeMode = "sandbox" | "production";

type RedirectTarget = "_self" | "_blank" | "_top" | "_parent";

export type CashfreeCheckoutOptions = {
  paymentSessionId: string;
  returnUrl?: string;
  redirectTarget?: RedirectTarget;
};

type CashfreeInitOptions = { mode: CashfreeMode };

type CashfreeInstance = {
  checkout: (options: CashfreeCheckoutOptions) => Promise<unknown> | unknown;
};

declare global {
  interface Window {
    Cashfree?: (options: CashfreeInitOptions) => CashfreeInstance;
  }
}

let loadPromise: Promise<void> | null = null;

export function loadCashfreeSdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Cashfree) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-cashfree-sdk="true"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load Cashfree SDK")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.dataset.cashfreeSdk = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.head.appendChild(script);
  });

  return loadPromise;
}

export async function startCashfreeCheckout(params: {
  paymentSessionId: string;
  mode: CashfreeMode;
  returnUrl?: string;
  redirectTarget?: RedirectTarget;
}): Promise<void> {
  await loadCashfreeSdk();

  if (!window.Cashfree) {
    throw new Error("Cashfree SDK not available");
  }

  const cashfree = window.Cashfree({ mode: params.mode });
  await cashfree.checkout({
    paymentSessionId: params.paymentSessionId,
    returnUrl: params.returnUrl,
    redirectTarget: params.redirectTarget,
  });
}
