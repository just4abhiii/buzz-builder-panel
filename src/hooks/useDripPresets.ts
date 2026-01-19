import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface DripPreset {
  id: string;
  user_id: string | null;
  name: string;
  service_type: string;
  quantity: number;
  interval_value: number;
  interval_unit: string;
  icon: string;
  color: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export const useDripPresets = (serviceType?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["drip-presets", serviceType, user?.id],
    queryFn: async () => {
      let query = supabase
        .from("drip_presets")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (serviceType) {
        query = query.eq("service_type", serviceType);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as DripPreset[];
    },
    enabled: !!user,
  });
};

// Helper to detect service type from service name/category
export const detectServiceType = (serviceName: string, category: string): string => {
  const lowerName = serviceName.toLowerCase();
  const lowerCategory = category.toLowerCase();
  
  if (lowerName.includes("view") || lowerCategory.includes("view")) return "views";
  if (lowerName.includes("like") || lowerCategory.includes("like")) return "likes";
  if (lowerName.includes("follower") || lowerCategory.includes("follower")) return "followers";
  if (lowerName.includes("comment") || lowerCategory.includes("comment")) return "comments";
  if (lowerName.includes("share") || lowerCategory.includes("share")) return "shares";
  if (lowerName.includes("subscriber") || lowerCategory.includes("subscriber")) return "subscribers";
  
  // Default to views
  return "views";
};
