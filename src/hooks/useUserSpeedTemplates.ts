import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface UserSpeedTemplate {
  id: string;
  user_id: string;
  name: string;
  runs: number;
  quantity_per_interval: number;
  interval_value: number;
  interval_unit: "minutes" | "hours" | "days";
  icon: string;
  color: string;
  is_default: boolean;
  sort_order: number;
  service_id: string | null;
  created_at: string;
  updated_at: string;
  services?: {
    id: string;
    name: string;
    category: string;
  } | null;
}

export interface CreateTemplateInput {
  name: string;
  quantity_per_interval: number;
  interval_value: number;
  interval_unit: "minutes" | "hours" | "days";
  icon?: string;
  color?: string;
  is_default?: boolean;
  service_id?: string | null;
}

export interface UpdateTemplateInput extends Partial<CreateTemplateInput> {
  id: string;
}

export const useUserSpeedTemplates = (serviceId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-speed-templates", user?.id, serviceId],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from("user_speed_templates")
        .select(`
          *,
          services:service_id (
            id,
            name,
            category
          )
        `)
        .eq("user_id", user.id)
        .order("sort_order", { ascending: true });

      // If serviceId is provided, filter by it (or templates with no service)
      if (serviceId) {
        query = query.or(`service_id.eq.${serviceId},service_id.is.null`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as UserSpeedTemplate[];
    },
    enabled: !!user,
  });
};

export const useCreateUserSpeedTemplate = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateTemplateInput) => {
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("user_speed_templates")
        .insert({
          user_id: user.id,
          name: input.name,
          quantity_per_interval: input.quantity_per_interval,
          interval_value: input.interval_value,
          interval_unit: input.interval_unit,
          icon: input.icon || "zap",
          color: input.color || "primary",
          is_default: input.is_default || false,
          service_id: input.service_id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-speed-templates"] });
      toast.success("Speed template created!");
    },
    onError: (error) => {
      toast.error("Failed to create template");
      console.error(error);
    },
  });
};

export const useUpdateUserSpeedTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateTemplateInput) => {
      const { id, ...updates } = input;

      const { data, error } = await supabase
        .from("user_speed_templates")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-speed-templates"] });
      toast.success("Template updated!");
    },
    onError: (error) => {
      toast.error("Failed to update template");
      console.error(error);
    },
  });
};

export const useDeleteUserSpeedTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("user_speed_templates")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-speed-templates"] });
      toast.success("Template deleted!");
    },
    onError: (error) => {
      toast.error("Failed to delete template");
      console.error(error);
    },
  });
};
