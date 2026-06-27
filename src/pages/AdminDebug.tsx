import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole, useIsAdmin } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-base">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-all">
        {children}
      </pre>
    </CardContent>
  </Card>
);

const userMenu = [
  "/order", "/quick-drip", "/combo", "/services", "/orders",
  "/wallet", "/affiliates", "/api", "/settings", "/support",
];
const adminMenu = [
  "/admin", "/admin/providers", "/admin/services", "/admin/combo-services",
  "/admin/users", "/admin/orders", "/admin/transactions", "/admin/zapupi",
  "/admin/affiliates", "/admin/content", "/admin/broadcast", "/admin/support",
];

export default function AdminDebug() {
  const { user, session } = useAuth();
  const { data: roles, isLoading: rolesLoading, refetch } = useUserRole();
  const { isAdmin } = useIsAdmin();
  const qc = useQueryClient();
  const [dbRoles, setDbRoles] = useState<any>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  const refresh = async () => {
    setDbError(null);
    const { data, error } = await supabase
      .from("user_roles")
      .select("role, created_at")
      .eq("user_id", user?.id ?? "");
    if (error) setDbError(error.message);
    setDbRoles(data);
  };

  useEffect(() => { if (user?.id) refresh(); }, [user?.id]);

  const claims = (session as any)?.access_token
    ? JSON.parse(atob((session as any).access_token.split(".")[1]))
    : null;

  const visibleMenu = isAdmin ? [...userMenu, ...adminMenu] : userMenu;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="text-2xl font-bold">Admin Access Debug</h1>
          <div className="flex gap-2">
            <Badge variant={isAdmin ? "default" : "destructive"}>
              {rolesLoading ? "Loading…" : isAdmin ? "ADMIN ✓" : "NOT ADMIN ✗"}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await qc.invalidateQueries({ queryKey: ["user-roles"] });
                await refetch();
                await refresh();
              }}
            >
              Re-check
            </Button>
          </div>
        </div>

        <Block title="Auth User">
          {JSON.stringify(
            { id: user?.id, email: user?.email, created_at: user?.created_at },
            null, 2
          )}
        </Block>

        <Block title="JWT Claims (decoded)">
          {claims ? JSON.stringify(
            {
              sub: claims.sub,
              email: claims.email,
              role: claims.role,
              aud: claims.aud,
              iss: claims.iss,
              exp: claims.exp,
              iat: claims.iat,
              app_metadata: claims.app_metadata,
              user_metadata: claims.user_metadata,
            }, null, 2
          ) : "No active session"}
        </Block>

        <Block title="Roles (from useUserRole hook → public.user_roles)">
          {rolesLoading
            ? "loading…"
            : JSON.stringify({ roles, isAdmin }, null, 2)}
        </Block>

        <Block title="Roles (direct DB query as authenticated user)">
          {dbError
            ? `ERROR: ${dbError}\n\nThis usually means the RLS policy is blocking your read.`
            : JSON.stringify(dbRoles, null, 2)}
        </Block>

        <Block title="Sidebar / Menu permissions being applied">
          {JSON.stringify(
            {
              source: "src/components/layout/DashboardSidebar.tsx",
              isAdmin,
              visibleSections: isAdmin ? ["userSections", "adminSections"] : ["userSections"],
              visibleRoutes: visibleMenu,
              hiddenAdminRoutes: isAdmin ? [] : adminMenu,
            }, null, 2
          )}
        </Block>

        <Block title="Diagnosis">
          {(() => {
            if (!user) return "❌ Not logged in.";
            if (rolesLoading) return "⏳ Role query still loading…";
            if (dbError) return `❌ RLS read blocked: ${dbError}`;
            if (!dbRoles || dbRoles.length === 0)
              return "❌ No row in public.user_roles for this user. Ask an admin to grant the role.";
            if (!isAdmin)
              return `⚠️ Roles found (${dbRoles.map((r: any) => r.role).join(", ")}) but none is 'admin'.`;
            return "✅ Admin access OK. Sidebar admin section should be visible after a refresh.";
          })()}
        </Block>
      </div>
    </DashboardLayout>
  );
}
