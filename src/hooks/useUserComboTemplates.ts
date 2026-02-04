import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface CustomDripSettings {
  [serviceItemId: string]: {
    drip_qty_per_run: number;
    drip_interval: number;
    drip_interval_unit: string;
  };
}

export interface UserComboTemplate {
  id: string;
  user_id: string;
  combo_service_id: string;
  name: string;
  custom_settings: CustomDripSettings;
  created_at: string;
  combo_services?: {
    id: string;
    name: string;
    platform: string;
  } | null;
}

export interface CreateTemplateInput {
  combo_service_id: string;
  name: string;
  custom_settings: CustomDripSettings;
}

// Fetch user's saved templates
export const useUserComboTemplates = (comboServiceId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-combo-templates", user?.id, comboServiceId],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from("user_combo_templates")
        .select(`
          *,
          combo_services (id, name, platform)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (comboServiceId) {
        query = query.eq("combo_service_id", comboServiceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      // Parse custom_settings from JSON
      return (data || []).map(item => ({
        ...item,
        custom_settings: (item.custom_settings || {}) as CustomDripSettings,
      })) as UserComboTemplate[];
    },
    enabled: !!user,
    staleTime: 120_000,
  });
};

// Create a new user template
export const useCreateUserComboTemplate = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateTemplateInput) => {
      if (!user) throw new Error("Must be logged in");

      const { data, error } = await supabase
        .from("user_combo_templates")
        .insert({
          user_id: user.id,
          combo_service_id: input.combo_service_id,
          name: input.name,
          custom_settings: input.custom_settings,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-combo-templates"] });
      toast.success("Template saved successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to save template: ${error.message}`);
    },
  });
};

// Delete a user template
export const useDeleteUserComboTemplate = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Must be logged in");

      const { error } = await supabase
        .from("user_combo_templates")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-combo-templates"] });
      toast.success("Template deleted successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to delete template: ${error.message}`);
    },
  });
};
