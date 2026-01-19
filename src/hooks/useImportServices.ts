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
}

export const useImportServices = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (services: ImportServiceInput[]) => {
      const results = [];
      
      for (const service of services) {
        // Apply markup to price
        const markupMultiplier = 1 + ((service.markup_percent || 20) / 100);
        const finalPrice = service.price * markupMultiplier;

        const { data, error } = await supabase
          .from("services")
          .insert({
            name: service.name,
            category: service.category,
            price: finalPrice,
            min_quantity: service.min_quantity,
            max_quantity: service.max_quantity,
            drip_feed_enabled: service.drip_feed_enabled,
            provider_id: service.provider_id,
            provider_service_id: service.provider_service_id,
            is_active: true,
            quality: "standard",
            speed: "medium",
          })
          .select()
          .single();

        if (error) {
          console.error("Failed to import service:", service.name, error);
        } else {
          results.push(data);
        }
      }

      return results;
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
