import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ProviderServiceItem {
  provider_service_id: string;
  name: string;
  category: string;
  rate: number;
  min_quantity: number;
  max_quantity: number;
  drip_feed_enabled: boolean;
  refill: boolean;
  cancel: boolean;
  type: string;
}

export interface FetchServicesResponse {
  success: boolean;
  provider_name: string;
  services: ProviderServiceItem[];
  count: number;
}

export const useFetchProviderServices = () => {
  return useMutation({
    mutationFn: async (providerId: string) => {
      const { data, error } = await supabase.functions.invoke("fetch-provider-services", {
        body: { provider_id: providerId },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      return data as FetchServicesResponse;
    },
    onSuccess: (data) => {
      toast.success(`Found ${data.count} services from ${data.provider_name}`);
    },
    onError: (error) => {
      toast.error(`Failed to fetch services: ${error.message}`);
    },
  });
};

export interface ImportServiceInput {
  provider_id: string;
  provider_service_id: string;
  name: string;
  category: string;
  price: number;
  min_quantity: number;
  max_quantity: number;
  drip_feed_enabled: boolean;
  markup_percent?: number;
  speed?: "slow" | "medium" | "fast" | "instant";
  quality?: "standard" | "premium" | "ultra";
  description?: string;
}

export const useImportServices = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (services: ImportServiceInput[]) => {
      if (!services.length) return [];

      // Apply markup and insert in a single batch (faster + avoids silent partial failures)
      const rows = services.map((service) => {
        const markupMultiplier = 1 + ((service.markup_percent || 20) / 100);
        const finalPrice = service.price * markupMultiplier;

        return {
          name: service.name,
          category: service.category,
          price: finalPrice,
          min_quantity: service.min_quantity,
          max_quantity: service.max_quantity,
          drip_feed_enabled: service.drip_feed_enabled,
          provider_id: service.provider_id,
          provider_service_id: service.provider_service_id,
          is_active: true,
          quality: service.quality || "standard",
          speed: service.speed || "medium",
          description: service.description || null,
        };
      });

      const { data, error } = await supabase.from("services").insert(rows).select();
      if (error) throw error;

      return data ?? [];
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success(`Successfully imported ${data.length} services!`);
    },
    onError: (error) => {
      toast.error(`Import failed: ${error.message}`);
    },
  });
};
