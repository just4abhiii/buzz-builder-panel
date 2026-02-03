import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SiteContent {
  id: string;
  key: string;
  value: string;
  label: string;
  category: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export const useSiteContent = () => {
  return useQuery({
    queryKey: ["site-content"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_content")
        .select("*")
        .order("category", { ascending: true });
      
      if (error) throw error;
      return data as SiteContent[];
    },
  });
};

export const useContentByKey = (key: string) => {
  const { data: allContent } = useSiteContent();
  return allContent?.find(c => c.key === key)?.value || "";
};

export const useContentMap = () => {
  const { data: allContent, isLoading } = useSiteContent();
  
  const contentMap: Record<string, string> = {};
  allContent?.forEach(c => {
    contentMap[c.key] = c.value;
  });
  
  return { content: contentMap, isLoading };
};

export const useUpdateSiteContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      const { data, error } = await supabase
        .from("site_content")
        .update({ value })
        .eq("key", key)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
    },
  });
};

export const useAddSiteContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (content: Omit<SiteContent, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("site_content")
        .insert(content)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
    },
  });
};

export const useDeleteSiteContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (key: string) => {
      const { error } = await supabase
        .from("site_content")
        .delete()
        .eq("key", key);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
    },
  });
};
