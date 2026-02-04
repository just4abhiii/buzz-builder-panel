import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Only block on initial auth check - render children immediately if session exists
  // This eliminates the loading flash between pages
  if (loading) {
    // Check if we have a session in localStorage for instant render
    const hasStoredSession = localStorage.getItem('sb-ktqocmffxzgkpdgckbfc-auth-token');
    if (hasStoredSession) {
      // Session exists, render children immediately while auth resolves
      return <>{children}</>;
    }
    // No stored session, show minimal loading (just blank, no spinner)
    return <div className="min-h-screen bg-background" />;
  }

  if (!user) {
    // Redirect to login page but save the attempted location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
