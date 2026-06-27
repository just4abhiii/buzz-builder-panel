import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  is_active: boolean;
  last_used_at: string | null;
  last_used_ip: string | null;
  request_count: number;
  created_at: string;
}

export interface ApiRequestLog {
  id: string;
  action: string;
  ip_address: string | null;
  status_code: number | null;
  response_ms: number | null;
  error_message: string | null;
  created_at: string;
  request_params: Record<string, unknown> | null;
  response_body: Record<string, unknown> | null;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function generateRandomKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `ksk_${hex}`;
}

export function useApiKeys() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['api-keys', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('api_keys')
        .select('id, name, key_prefix, is_active, last_used_at, last_used_ip, request_count, created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ApiKey[];
    },
    enabled: !!user,
  });
}

export function useCreateApiKey() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!user) throw new Error('Not authenticated');
      const plain = generateRandomKey();
      const hash = await sha256Hex(plain);
      const prefix = plain.slice(0, 12);
      const { error } = await supabase.from('api_keys').insert({
        user_id: user.id,
        name: name || 'Default',
        key_hash: hash,
        key_prefix: prefix,
      });
      if (error) throw error;
      return plain;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['api-keys', user?.id] });
      toast.success('API key created. Copy it now — you won\'t see it again.');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useRevokeApiKey() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('api_keys').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['api-keys', user?.id] });
      toast.success('API key revoked');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useRegenerateApiKey() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const plain = generateRandomKey();
      const hash = await sha256Hex(plain);
      const prefix = plain.slice(0, 12);

      // Delete all existing keys for this user first
      const { error: deleteError } = await supabase.from('api_keys').delete().eq('user_id', user.id);
      if (deleteError) throw deleteError;

      // Insert new key
      const { error } = await supabase.from('api_keys').insert({
        user_id: user.id,
        name: 'Default',
        key_hash: hash,
        key_prefix: prefix,
      });
      if (error) throw error;
      return plain;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['api-keys', user?.id] });
      toast.success('New API key generated. Copy it now — you won\'t see it again.');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useApiLogs(limit = 50) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['api-logs', user?.id, limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('api_request_logs')
        .select('id, action, ip_address, status_code, response_ms, error_message, created_at, request_params, response_body')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as ApiRequestLog[];
    },
    enabled: !!user,
    refetchInterval: 15000,
  });
}
