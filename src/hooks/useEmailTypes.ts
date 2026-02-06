import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface EmailType {
  id: string;
  name: string;
  value: string;
  icon: string | null;
  color: string | null;
  is_active: boolean | null;
  sort_order: number | null;
  created_at: string;
}

export interface CreateEmailTypeInput {
  name: string;
  value: string;
  icon?: string;
  color?: string;
  is_active?: boolean;
  sort_order?: number;
}

// Fetch active email types (for dropdowns)
export const useEmailTypes = () => {
  return useQuery({
    queryKey: ["email-types"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_types")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return data as EmailType[];
    },
  });
};

// Fetch all email types (admin)
export const useAllEmailTypes = () => {
  return useQuery({
    queryKey: ["email-types", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_types")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return data as EmailType[];
    },
  });
};

// Create new email type
export const useCreateEmailType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateEmailTypeInput) => {
      const { data, error } = await supabase
        .from("email_types")
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-types"] });
    },
  });
};

// Update email type
export const useUpdateEmailType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<EmailType> & { id: string }) => {
      const { data, error } = await supabase
        .from("email_types")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-types"] });
    },
  });
};

// Delete email type
export const useDeleteEmailType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("email_types")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-types"] });
    },
  });
};
