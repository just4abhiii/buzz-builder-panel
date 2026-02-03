import { Suspense, lazy } from "react";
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
import { Loader2 } from "lucide-react";
// Critical pages - loaded immediately
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

// Lazy loaded pages for better performance
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Services = lazy(() => import("./pages/Services"));
const PublicServices = lazy(() => import("./pages/PublicServices"));
const NewOrder = lazy(() => import("./pages/NewOrder"));
const Orders = lazy(() => import("./pages/Orders"));
const Wallet = lazy(() => import("./pages/Wallet"));
const Support = lazy(() => import("./pages/Support"));
const Settings = lazy(() => import("./pages/Settings"));
const ApiDocs = lazy(() => import("./pages/ApiDocs"));
const QuickDripFeed = lazy(() => import("./pages/QuickDripFeed"));
const Affiliates = lazy(() => import("./pages/Affiliates"));
const ReferralRedirect = lazy(() => import("./pages/ReferralRedirect"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Contact = lazy(() => import("./pages/Contact"));
const Refund = lazy(() => import("./pages/Refund"));

// Admin pages - lazy loaded
const AdminOverview = lazy(() => import("./pages/AdminOverview"));
const AdminProviders = lazy(() => import("./pages/AdminProviders"));
const AdminServices = lazy(() => import("./pages/AdminServices"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const AdminOrders = lazy(() => import("./pages/AdminOrders"));
const AdminTransactions = lazy(() => import("./pages/AdminTransactions"));
const AdminSupport = lazy(() => import("./pages/AdminSupport"));
const AdminAffiliates = lazy(() => import("./pages/AdminAffiliates"));
const AdminWithdrawals = lazy(() => import("./pages/AdminWithdrawals"));
const AdminContent = lazy(() => import("./pages/AdminContent"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2, // Retry failed requests twice
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
      staleTime: 60_000, // 1 minute default
      gcTime: 300_000, // 5 minutes cache
      refetchOnWindowFocus: false,
      refetchOnReconnect: true, // Refetch when network reconnects
      networkMode: 'offlineFirst', // Use cache first when offline
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
      networkMode: 'offlineFirst',
    },
  },
});

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-muted-foreground">Loading...</p>
    </div>
  </div>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/public-services" element={<Suspense fallback={<PageLoader />}><PublicServices /></Suspense>} />
              <Route path="/api-docs" element={<Suspense fallback={<PageLoader />}><ApiDocs /></Suspense>} />
              
              <Route path="/terms" element={<Suspense fallback={<PageLoader />}><Terms /></Suspense>} />
              <Route path="/privacy" element={<Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
              <Route path="/contact" element={<Suspense fallback={<PageLoader />}><Contact /></Suspense>} />
              <Route path="/refund" element={<Suspense fallback={<PageLoader />}><Refund /></Suspense>} />
              <Route path="/ref/:code" element={<Suspense fallback={<PageLoader />}><ReferralRedirect /></Suspense>} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<Suspense fallback={<PageLoader />}><ForgotPassword /></Suspense>} />
              <Route path="/reset-password" element={<Suspense fallback={<PageLoader />}><ResetPassword /></Suspense>} />
              <Route
                path="/order"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><NewOrder /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/services"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Services /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/quick-drip"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><QuickDripFeed /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Orders /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/affiliates"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Affiliates /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wallet"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Wallet /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/support"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Support /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><Settings /></Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/api"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<PageLoader />}><ApiDocs /></Suspense>
                  </ProtectedRoute>
                }
              />
              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminOverview /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/providers"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminProviders /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminServices /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminUsers /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminOrders /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/transactions"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminTransactions /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminSupport /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/affiliates"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminAffiliates /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/withdrawals"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminWithdrawals /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Suspense fallback={<PageLoader />}><AdminContent /></Suspense>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
