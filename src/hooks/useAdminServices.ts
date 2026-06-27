import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface AdminService {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price: number;
  min_quantity: number;
  max_quantity: number;
  quality: string | null;
  speed: string | null;
  drip_feed_enabled: boolean | null;
  is_active: boolean | null;
  provider_id: string | null;
  provider_service_id: string | null;
  start_time: string | null;
  refill: string | null;
  cancel_allowed: string | null;
  drop_type: string | null;
  created_at: string;
  updated_at: string;
  public_code: number | null;
}

export interface CreateServiceInput {
  name: string;
  category: string;
  description?: string;
  price: number;
  min_quantity: number;
  max_quantity: number;
  quality?: string;
  speed?: string;
  drip_feed_enabled?: boolean;
  is_active?: boolean;
  provider_id?: string;
  provider_service_id?: string;
  start_time?: string;
  refill?: string;
  cancel_allowed?: string;
  drop_type?: string;
  public_code?: number | null;
}

export interface UpdateServiceInput extends Partial<CreateServiceInput> {
  id: string;
}

export const useAdminServices = () => {
  return useQuery({
    queryKey: ["admin-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("category", { ascending: true })
        .order("name", { ascending: true });

      if (error) throw error;
      return data as AdminService[];
    },
    staleTime: 30_000, // 30 seconds caching
  });
};

export const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateServiceInput) => {
      const { data, error } = await supabase
        .from("services")
        .insert({
          name: input.name,
          category: input.category,
          description: input.description,
          price: input.price,
          min_quantity: input.min_quantity,
          max_quantity: input.max_quantity,
          quality: input.quality || "standard",
          speed: input.speed || "medium",
          drip_feed_enabled: input.drip_feed_enabled ?? false,
          is_active: input.is_active ?? true,
          provider_id: input.provider_id,
          provider_service_id: input.provider_service_id,
          start_time: input.start_time || "0-1 HR",
          refill: input.refill || "No Refill",
          cancel_allowed: input.cancel_allowed || "No",
          drop_type: input.drop_type || "Non-Drop",
          ...(input.public_code != null ? { public_code: input.public_code } : {}),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service created successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateServiceInput) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from("services")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service updated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("services")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service deleted successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useBulkDeleteServices = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      if (!ids.length) return 0;

      const { error, count } = await supabase
        .from("services")
        .delete({ count: "exact" })
        .in("id", ids);

      if (error) throw error;
      return count ?? ids.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success(`Deleted ${count} services successfully!`);
    },
    onError: (error) => {
      toast.error(`Bulk delete failed: ${error.message}`);
    },
  });
};
