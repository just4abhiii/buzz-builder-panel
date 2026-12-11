import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { AdminRoute } from "@/components/auth/AdminRoute";

// Preload logo for instant display across all pages
import "@/assets/logo-icon.png";

// All pages - loaded immediately for instant navigation
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import PublicServices from "./pages/PublicServices";
import NewOrder from "./pages/NewOrder";
import Orders from "./pages/Orders";
import Wallet from "./pages/Wallet";
import Support from "./pages/Support";
import Settings from "./pages/Settings";
import ApiDocs from "./pages/ApiDocs";
import QuickDripFeed from "./pages/QuickDripFeed";
import Affiliates from "./pages/Affiliates";
import ReferralRedirect from "./pages/ReferralRedirect";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import Refund from "./pages/Refund";

// Admin pages
import AdminProviders from "./pages/AdminProviders";
import AdminServices from "./pages/AdminServices";
import AdminUsers from "./pages/AdminUsers";
import AdminTransactions from "./pages/AdminTransactions";
import AdminSupport from "./pages/AdminSupport";
import AdminAffiliates from "./pages/AdminAffiliates";
import AdminDebug from "./pages/AdminDebug";
import AdminApiTester from "./pages/AdminApiTester";
import AdminEmailDiagnosis from "./pages/AdminEmailDiagnosis";
import ThemeGallery from "./pages/themes/ThemeGallery";
import ThemeDemo from "./pages/themes/ThemeDemo";
import { ReferenceThemeAuth } from "./components/panel/ReferenceThemeAuth";
import ThemeSelectionEntry from "./components/panel/ThemeSelectionEntry";
import {
  PANEL_THEME_CHANGE_EVENT,
  getPanelTheme,
  getStoredPanelTheme,
  isDarkPanelTheme,
} from "./lib/panel-themes";
import PanelThemeRoot from "./components/panel/PanelThemeRoot";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      retryDelay: 1000,
      staleTime: 60_000,
      gcTime: 300_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      networkMode: 'offlineFirst',
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
      networkMode: 'offlineFirst',
    },
  },
});

function AppRoutes({ activeTheme }: { activeTheme: string | null }) {
  return (
    <Routes>
      <Route path="/" element={activeTheme ? <ThemeDemo forcedTheme={activeTheme} /> : <Landing />} />
      <Route path="/themes" element={<ThemeGallery />} />
      <Route path="/demo/:theme" element={<ThemeDemo />} />
      <Route path="/public-services" element={<PublicServices />} />
      <Route path="/api-docs" element={<ApiDocs />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/refund" element={<Refund />} />
      <Route path="/ref/:code" element={<ReferralRedirect />} />
      <Route path="/login" element={<ReferenceThemeAuth theme={activeTheme}><Login /></ReferenceThemeAuth>} />
      <Route path="/register" element={<ReferenceThemeAuth theme={activeTheme}><Register /></ReferenceThemeAuth>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Routes: the same real RussianSMM pages serve every selected theme. */}
      <Route path="/order" element={<ProtectedRoute><NewOrder /></ProtectedRoute>} />
      <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
      <Route path="/quick-drip" element={<ProtectedRoute><QuickDripFeed /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
      <Route path="/affiliates" element={<ProtectedRoute><Affiliates /></ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
      <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/api" element={<ProtectedRoute><ApiDocs /></ProtectedRoute>} />

      {/* Admin Routes: provider creation and service imports keep their existing logic. */}
      <Route path="/admin" element={<ProtectedRoute><AdminRoute><AdminProviders /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/providers" element={<ProtectedRoute><AdminRoute><AdminProviders /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/services" element={<ProtectedRoute><AdminRoute><AdminServices /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><AdminRoute><AdminUsers /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/transactions" element={<ProtectedRoute><AdminRoute><AdminTransactions /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/support" element={<ProtectedRoute><AdminRoute><AdminSupport /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/affiliates" element={<ProtectedRoute><AdminRoute><AdminAffiliates /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/api-tester" element={<ProtectedRoute><AdminRoute><AdminApiTester /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin/email-diagnosis" element={<ProtectedRoute><AdminRoute><AdminEmailDiagnosis /></AdminRoute></ProtectedRoute>} />
      <Route path="/admin-debug" element={<ProtectedRoute><AdminDebug /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => {
  const [activeTheme, setActiveTheme] = useState<string | null>(() => getStoredPanelTheme());

  useEffect(() => {
    const updateTheme = () => setActiveTheme(getStoredPanelTheme());
    updateTheme();
    window.addEventListener(PANEL_THEME_CHANGE_EVENT, updateTheme);
    window.addEventListener("storage", updateTheme);
    return () => {
      window.removeEventListener(PANEL_THEME_CHANGE_EVENT, updateTheme);
      window.removeEventListener("storage", updateTheme);
    };
  }, []);

  const panelTheme = activeTheme ? getPanelTheme(activeTheme) : null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          forcedTheme={panelTheme ? (isDarkPanelTheme(panelTheme) ? "dark" : "light") : undefined}
        >
          {panelTheme && <PanelThemeRoot theme={panelTheme} />}
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <ThemeSelectionEntry />
              <AuthProvider>
                {panelTheme ? (
                  <div
                    data-theme={panelTheme.slug}
                    className="min-h-screen bg-background text-foreground"
                  >
                    <AppRoutes activeTheme={panelTheme.slug} />
                  </div>
                ) : <AppRoutes activeTheme={null} />}
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
