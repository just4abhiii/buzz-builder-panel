import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useEffect } from "react";

export interface TicketAttachment {
  id: string;
  ticket_id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  user_id: string;
  order_id: string | null;
  category: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  orders?: {
    id: string;
    link: string;
    status: string;
    services?: {
      name: string;
    };
  } | null;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
  attachments?: TicketAttachment[];
}

export interface SupportReply {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  is_admin: boolean;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
}

export interface CreateTicketData {
  order_id?: string | null;
  category: string;
  subject: string;
  message: string;
  priority?: string;
  attachments?: File[];
}

export const TICKET_CATEGORIES = [
  { value: "order_not_started", label: "Order Not Started" },
  { value: "order_incomplete", label: "Order Incomplete" },
  { value: "order_cancelled", label: "Order Cancelled" },
  { value: "wrong_link", label: "Wrong Link Submitted" },
  { value: "refund_request", label: "Refund Request" },
  { value: "payment_issue", label: "Payment Issue" },
  { value: "wallet_issue", label: "Wallet Issue" },
  { value: "api_issue", label: "API Issue" },
  { value: "account_issue", label: "Account Issue" },
  { value: "service_quality", label: "Service Quality Issue" },
  { value: "speed_issue", label: "Slow Delivery" },
  { value: "other", label: "Other" },
];

export const TICKET_STATUSES = [
  { value: "open", label: "Open", color: "bg-blue-500" },
  { value: "in_progress", label: "In Progress", color: "bg-yellow-500" },
  { value: "waiting_customer", label: "Waiting for Customer", color: "bg-orange-500" },
  { value: "resolved", label: "Resolved", color: "bg-green-500" },
  { value: "closed", label: "Closed", color: "bg-gray-500" },
];

export const TICKET_PRIORITIES = [
  { value: "low", label: "Low", color: "bg-gray-500" },
  { value: "normal", label: "Normal", color: "bg-blue-500" },
  { value: "high", label: "High", color: "bg-orange-500" },
  { value: "urgent", label: "Urgent", color: "bg-red-500" },
];

// Hook to fetch user's tickets with real-time updates
export function useUserTickets() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`user-tickets-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["support-tickets", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return useQuery({
    queryKey: ["support-tickets", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("support_tickets")
        .select(`
          *,
          orders (
            id,
            link,
            status,
            services (name)
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as SupportTicket[];
    },
    enabled: !!user,
  });
}

// Hook to fetch all tickets (admin)
export function useAllTickets(statusFilter?: string) {
  return useQuery({
    queryKey: ["all-support-tickets", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("support_tickets")
        .select(`
          *,
          orders (
            id,
            link,
            status,
            services (name)
          )
        `)
        .order("created_at", { ascending: false });

      if (statusFilter && statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data: ticketsData, error } = await query;

      if (error) throw error;

      // Fetch profiles separately
      const userIds = [...new Set(ticketsData.map(t => t.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, full_name, email")
        .in("user_id", userIds);

      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      return ticketsData.map(ticket => ({
        ...ticket,
        profiles: profilesMap.get(ticket.user_id) || null,
      })) as SupportTicket[];
    },
  });
}

// Hook to fetch ticket replies with real-time updates
export function useTicketReplies(ticketId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!ticketId) return;

    const channel = supabase
      .channel(`ticket-replies-${ticketId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'support_replies',
          filter: `ticket_id=eq.${ticketId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["ticket-replies", ticketId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ticketId, queryClient]);

  return useQuery({
    queryKey: ["ticket-replies", ticketId],
    queryFn: async () => {
      const { data: repliesData, error } = await supabase
        .from("support_replies")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Fetch profiles separately
      const userIds = [...new Set(repliesData.map(r => r.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, full_name, email")
        .in("user_id", userIds);

      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      return repliesData.map(reply => ({
        ...reply,
        profiles: profilesMap.get(reply.user_id) || null,
      })) as SupportReply[];
    },
    enabled: !!ticketId,
  });
}

// Hook to create a ticket with attachments
export function useCreateTicket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: CreateTicketData) => {
      if (!user) throw new Error("Not authenticated");

      // Create ticket first
      const { data: ticket, error } = await supabase
        .from("support_tickets")
        .insert({
          user_id: user.id,
          order_id: data.order_id || null,
          category: data.category,
          subject: data.subject,
          message: data.message,
          priority: data.priority || "normal",
        })
        .select()
        .single();

      if (error) throw error;

      // Upload attachments if provided
      if (data.attachments && data.attachments.length > 0) {
        for (const file of data.attachments) {
          const filePath = `${user.id}/${ticket.id}/${Date.now()}_${file.name}`;
          
          const { error: uploadError } = await supabase.storage
            .from("ticket-attachments")
            .upload(filePath, file);

          if (uploadError) {
            console.error("Failed to upload attachment:", uploadError);
            continue;
          }

          // Save attachment record
          await supabase.from("ticket_attachments").insert({
            ticket_id: ticket.id,
            user_id: user.id,
            file_name: file.name,
            file_path: filePath,
            file_size: file.size,
            mime_type: file.type,
          });
        }
      }

      return ticket;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success("Ticket submitted successfully!");
    },
    onError: (error) => {
      toast.error("Failed to submit ticket: " + error.message);
    },
  });
}

// Hook to fetch ticket attachments
export function useTicketAttachments(ticketId: string) {
  return useQuery({
    queryKey: ["ticket-attachments", ticketId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_attachments")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as TicketAttachment[];
    },
    enabled: !!ticketId,
  });
}

// Helper to get public URL for an attachment
export async function getAttachmentUrl(filePath: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from("ticket-attachments")
    .createSignedUrl(filePath, 60 * 10);
  if (error) return null;
  return data?.signedUrl ?? null;
}


// Hook to add a reply (with email notification for admin replies)
export function useAddReply() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      ticketId,
      message,
      isAdmin = false,
    }: {
      ticketId: string;
      message: string;
      isAdmin?: boolean;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("support_replies")
        .insert({
          ticket_id: ticketId,
          user_id: user.id,
          message,
          is_admin: isAdmin,
        })
        .select()
        .single();

      if (error) throw error;

      // Send email notification if admin reply
      if (isAdmin) {
        try {
          await supabase.functions.invoke("send-ticket-reply-notification", {
            body: { ticketId, replyMessage: message },
          });
        } catch (emailError) {
          console.error("Failed to send email notification:", emailError);
          // Don't throw - reply was still created successfully
        }
      }

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["ticket-replies", variables.ticketId] });
      toast.success(variables.isAdmin ? "Reply sent & user notified!" : "Reply sent!");
    },
    onError: (error) => {
      toast.error("Failed to send reply: " + error.message);
    },
  });
}

// Hook to update ticket status (admin)
export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ticketId,
      status,
      priority,
    }: {
      ticketId: string;
      status?: string;
      priority?: string;
    }) => {
      const updates: { status?: string; priority?: string } = {};
      if (status) updates.status = status;
      if (priority) updates.priority = priority;

      const { data, error } = await supabase
        .from("support_tickets")
        .update(updates)
        .eq("id", ticketId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success("Ticket updated!");
    },
    onError: (error) => {
      toast.error("Failed to update ticket: " + error.message);
    },
  });
}
