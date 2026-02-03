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
    staleTime: 0, // Always fetch fresh data - roles are critical
    gcTime: 60_000, // 1 minute cache
    refetchOnWindowFocus: true,
    refetchOnMount: "always", // Always refetch when component mounts
    retry: 2,
  });
};

export const useIsAdmin = () => {
  const { data: roles, isLoading, isFetching } = useUserRole();
  return {
    isAdmin: roles?.includes("admin") ?? false,
    isLoading: isLoading || isFetching,
  };
};
