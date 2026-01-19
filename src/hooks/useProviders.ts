import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Provider {
  id: string;
  name: string;
  api_url: string;
  api_key: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProviderInput {
  id: string;
  name: string;
  api_url: string;
  api_key: string;
  is_active?: boolean;
}

export interface UpdateProviderInput {
  id: string;
  name?: string;
  api_url?: string;
  api_key?: string;
  is_active?: boolean;
}

export const useProviders = () => {
  return useQuery({
    queryKey: ["providers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("providers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Provider[];
    },
  });
};

export const useCreateProvider = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateProviderInput) => {
      const { data, error } = await supabase
        .from("providers")
        .insert({
          id: input.id,
          name: input.name,
          api_url: input.api_url,
          api_key: input.api_key,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      toast.success("Provider created successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateProvider = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateProviderInput) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from("providers")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      toast.success("Provider updated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteProvider = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("providers")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      toast.success("Provider deleted successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useTestProviderConnection = () => {
  return useMutation({
    mutationFn: async ({ api_url, api_key }: { api_url: string; api_key: string }) => {
      // Test connection by checking balance (standard SMM API endpoint)
      const payload = new URLSearchParams({
        key: api_key,
        action: "balance",
      });

      const response = await fetch(api_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: payload.toString(),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      return data;
    },
    onSuccess: (data) => {
      toast.success(`Connection successful! Balance: ${data.balance || "N/A"}`);
    },
    onError: (error) => {
      toast.error(`Connection failed: ${error.message}`);
    },
  });
};
