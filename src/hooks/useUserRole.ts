import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "admin" | "moderator" | "user";

export const useUserRole = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-roles", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

      if (error) {
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data.map((r) => r.role as AppRole);
    },
    enabled: !!user,
    staleTime: 300_000, // 5 minutes - roles don't change often
    gcTime: 600_000, // 10 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev, // Keep previous data
  });
};

export const useIsAdmin = () => {
  const { data: roles, isLoading } = useUserRole();
  return {
    isAdmin: roles?.includes("admin") ?? false,
    isLoading,
  };
};
