import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "admin" | "moderator" | "user";

export const useUserRole = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-roles", user?.id],
    queryFn: async ({ signal }) => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .abortSignal(signal);

      if (error) {
        // Don't throw on abort - return empty array
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data.map((r) => r.role as AppRole);
    },
    enabled: !!user,
    staleTime: 120_000, // 2 minutes - roles don't change often
    gcTime: 300_000, // 5 minutes cache
    refetchOnWindowFocus: false, // Don't refetch on focus - causes loops
    refetchOnMount: false, // Use cached data on mount
    retry: 1,
  });
};

export const useIsAdmin = () => {
  const { data: roles, isLoading } = useUserRole();
  return {
    isAdmin: roles?.includes("admin") ?? false,
    isLoading,
  };
};
