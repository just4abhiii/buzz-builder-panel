import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface OrderTemplate {
  id: string;
  user_id: string;
  name: string;
  service_id: string | null;
  quantity: number | null;
  is_drip_feed: boolean;
  drip_runs: number | null;
  drip_interval: number | null;
  drip_interval_unit: "minutes" | "hours" | "days" | null;
  created_at: string;
  updated_at: string;
  services?: {
    name: string;
    category: string;
  } | null;
}

export interface CreateTemplateInput {
  name: string;
  service_id?: string;
  quantity?: number;
  is_drip_feed?: boolean;
  drip_runs?: number;
  drip_interval?: number;
  drip_interval_unit?: "minutes" | "hours" | "days";
}

export const useOrderTemplates = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["order-templates", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("order_templates")
        .select(`
          *,
          services (
            name,
            category
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as OrderTemplate[];
    },
    enabled: !!user,
  });
};

export const useCreateTemplate = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateTemplateInput) => {
      if (!user) throw new Error("Must be logged in");

      const { data, error } = await supabase
        .from("order_templates")
        .insert({
          user_id: user.id,
          name: input.name,
          service_id: input.service_id || null,
          quantity: input.quantity || null,
          is_drip_feed: input.is_drip_feed ?? true,
          drip_runs: input.drip_runs || null,
          drip_interval: input.drip_interval || null,
          drip_interval_unit: input.drip_interval_unit || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-templates"] });
      toast.success("Template saved!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<CreateTemplateInput> & { id: string }) => {
      const { data, error } = await supabase
        .from("order_templates")
        .update(input)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-templates"] });
      toast.success("Template updated!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("order_templates")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-templates"] });
      toast.success("Template deleted!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
