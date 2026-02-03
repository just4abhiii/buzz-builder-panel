import { Navigate } from "react-router-dom";
import { useUserRole } from "@/hooks/useUserRole";
import { Loader2 } from "lucide-react";

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { data: roles, isLoading, isFetched } = useUserRole();
  const isAdmin = roles?.includes("admin") ?? false;

  // Show loader only on initial fetch (no cached data yet)
  if (isLoading && !isFetched && !roles) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // After data is fetched, check admin status
  if (isFetched && !isAdmin) {
    return <Navigate to="/order" replace />;
  }

  // Show content if admin or still loading with cached data
  return <>{children}</>;
}
