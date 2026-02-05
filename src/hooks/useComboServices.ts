import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ComboServiceItem {
  id: string;
  combo_id: string;
  service_id: string;
  engagement_type: string;
  ratio_percent: number;
  is_base: boolean;
  default_drip_qty_per_run: number;
  default_drip_interval: number;
  default_drip_interval_unit: string;
  sort_order: number;
  created_at: string;
  services?: {
    id: string;
    name: string;
    price: number;
    min_quantity: number;
    max_quantity: number;
    provider_service_id: string | null;
  } | null;
}

export interface ComboService {
  id: string;
  name: string;
  platform: string;
  provider_id: string | null;
  description: string | null;
  icon: string;
  color: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  combo_service_items?: ComboServiceItem[];
  providers?: {
    id: string;
    name: string;
  } | null;
}

export interface CreateComboServiceInput {
  name: string;
  platform: string;
  provider_id: string;
  description?: string;
  icon?: string;
  color?: string;
  items: {
    service_id: string;
    engagement_type: string;
    ratio_percent: number;
    is_base: boolean;
    default_drip_qty_per_run: number;
    default_drip_interval: number;
    default_drip_interval_unit: string;
    sort_order: number;
  }[];
}

// Fetch all active combo services (for users)
export const useComboServices = (platform?: string) => {
  return useQuery({
    queryKey: ["combo-services", platform],
    queryFn: async () => {
      let query = supabase
        .from("combo_services")
        .select(`
          *,
          providers (id, name),
          combo_service_items (
            *,
            services (id, name, price, min_quantity, max_quantity, provider_service_id)
          )
        `)
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (platform) {
        query = query.eq("platform", platform);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ComboService[];
    },
    staleTime: 300_000, // 5 minutes
    gcTime: 600_000, // 10 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev,
  });
};

// Fetch all combo services for admin (including inactive)
export const useAdminComboServices = () => {
  return useQuery({
    queryKey: ["admin-combo-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("combo_services")
        .select(`
          *,
          providers (id, name),
          combo_service_items (
            *,
            services (id, name, price, min_quantity, max_quantity, provider_service_id)
          )
        `)
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return data as ComboService[];
    },
    staleTime: 60_000,
    gcTime: 600_000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev,
  });
};

// Create a new combo service
export const useCreateComboService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateComboServiceInput) => {
      // First, create the combo service
      const { data: combo, error: comboError } = await supabase
        .from("combo_services")
        .insert({
          name: input.name,
          platform: input.platform,
          provider_id: input.provider_id,
          description: input.description,
          icon: input.icon || "rocket",
          color: input.color || "violet",
        })
        .select()
        .single();

      if (comboError) throw comboError;

      // Then, create all combo service items
      const items = input.items.map((item) => ({
        combo_id: combo.id,
        service_id: item.service_id,
        engagement_type: item.engagement_type,
        ratio_percent: item.ratio_percent,
        is_base: item.is_base,
        default_drip_qty_per_run: item.default_drip_qty_per_run,
        default_drip_interval: item.default_drip_interval,
        default_drip_interval_unit: item.default_drip_interval_unit,
        sort_order: item.sort_order,
      }));

      const { error: itemsError } = await supabase
        .from("combo_service_items")
        .insert(items);

      if (itemsError) throw itemsError;

      return combo;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-combo-services"] });
      queryClient.invalidateQueries({ queryKey: ["combo-services"] });
      toast.success("Combo bundle created successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to create combo: ${error.message}`);
    },
  });
};

// Update a combo service
export const useUpdateComboService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: Partial<CreateComboServiceInput> & { id: string }) => {
      // Update the combo service
      const { error: comboError } = await supabase
        .from("combo_services")
        .update({
          name: input.name,
          platform: input.platform,
          provider_id: input.provider_id,
          description: input.description,
          icon: input.icon,
          color: input.color,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (comboError) throw comboError;

      // If items are provided, delete old and insert new
      if (input.items) {
        await supabase.from("combo_service_items").delete().eq("combo_id", id);

        const items = input.items.map((item) => ({
          combo_id: id,
          service_id: item.service_id,
          engagement_type: item.engagement_type,
          ratio_percent: item.ratio_percent,
          is_base: item.is_base,
          default_drip_qty_per_run: item.default_drip_qty_per_run,
          default_drip_interval: item.default_drip_interval,
          default_drip_interval_unit: item.default_drip_interval_unit,
          sort_order: item.sort_order,
        }));

        const { error: itemsError } = await supabase
          .from("combo_service_items")
          .insert(items);

        if (itemsError) throw itemsError;
      }

      return { id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-combo-services"] });
      queryClient.invalidateQueries({ queryKey: ["combo-services"] });
      toast.success("Combo bundle updated successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to update combo: ${error.message}`);
    },
  });
};

// Toggle combo service active status
export const useToggleComboService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from("combo_services")
        .update({ is_active, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;
      return { id, is_active };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-combo-services"] });
      queryClient.invalidateQueries({ queryKey: ["combo-services"] });
      toast.success(
        `Combo ${data.is_active ? "enabled" : "disabled"} successfully!`
      );
    },
    onError: (error) => {
      toast.error(`Failed to update combo: ${error.message}`);
    },
  });
};

// Delete a combo service
export const useDeleteComboService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("combo_services")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-combo-services"] });
      queryClient.invalidateQueries({ queryKey: ["combo-services"] });
      toast.success("Combo bundle deleted successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to delete combo: ${error.message}`);
    },
  });
};
