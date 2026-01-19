import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { motion } from "framer-motion";
import {
  Ticket,
  Search,
  Eye,
  Send,
  Loader2,
  User,
  Clock,
  MessageCircle,
  Filter,
  Paperclip,
  Image as ImageIcon,
  File,
} from "lucide-react";
import {
  useAllTickets,
  useTicketReplies,
  useAddReply,
  useUpdateTicketStatus,
  useTicketAttachments,
  getAttachmentUrl,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  SupportTicket,
} from "@/hooks/useSupportTickets";
import { format } from "date-fns";

const TicketManageDialog = ({
  ticket,
  open,
  onOpenChange,
}: {
  ticket: SupportTicket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [replyMessage, setReplyMessage] = useState("");
  const [newStatus, setNewStatus] = useState(ticket?.status || "");
  const [newPriority, setNewPriority] = useState(ticket?.priority || "");
  
  const { data: replies, isLoading: repliesLoading } = useTicketReplies(ticket?.id || "");
  const { data: attachments } = useTicketAttachments(ticket?.id || "");
  const addReply = useAddReply();
  const updateStatus = useUpdateTicketStatus();

  const handleSendReply = async () => {
    if (!ticket || !replyMessage.trim()) return;

    await addReply.mutateAsync({
      ticketId: ticket.id,
      message: replyMessage.trim(),
      isAdmin: true,
    });
    setReplyMessage("");
  };

  const handleUpdateTicket = async () => {
    if (!ticket) return;

    const updates: { status?: string; priority?: string } = {};
    if (newStatus !== ticket.status) updates.status = newStatus;
    if (newPriority !== ticket.priority) updates.priority = newPriority;

    if (Object.keys(updates).length > 0) {
      await updateStatus.mutateAsync({ ticketId: ticket.id, ...updates });
    }
  };

  if (!ticket) return null;

  const statusInfo = TICKET_STATUSES.find((s) => s.value === ticket.status);
  const categoryInfo = TICKET_CATEGORIES.find((c) => c.value === ticket.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5" />
            Manage Ticket
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Ticket Header */}
          <div className="p-4 rounded-lg bg-secondary/30 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{ticket.subject}</h3>
                <p className="text-sm text-muted-foreground">
                  {categoryInfo?.label} • Created {format(new Date(ticket.created_at), "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
              <Badge className={statusInfo?.color + " text-white"}>
                {statusInfo?.label}
              </Badge>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4" />
              <span className="font-medium">{ticket.profiles?.full_name || "Unknown User"}</span>
              <span className="text-muted-foreground">({ticket.profiles?.email})</span>
            </div>

            {ticket.orders && (
              <div className="text-sm">
                <span className="text-muted-foreground">Order:</span>{" "}
                <span className="font-mono">{ticket.orders.id.slice(0, 8)}</span> -{" "}
                {ticket.orders.services?.name} ({ticket.orders.status})
              </div>
            )}
          </div>

          {/* Status/Priority Controls */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={newStatus || ticket.status} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={newPriority || ticket.priority} onValueChange={setNewPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Button
                onClick={handleUpdateTicket}
                disabled={updateStatus.isPending}
                size="sm"
              >
                {updateStatus.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Update Ticket
              </Button>
            </div>
          </div>

          {/* Original Message */}
          <div className="p-4 rounded-lg bg-card border">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4" />
              <span className="font-medium text-sm">Customer</span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(ticket.created_at), "MMM d 'at' h:mm a")}
              </span>
            </div>
            <p className="whitespace-pre-wrap">{ticket.message}</p>
          </div>

          {/* Attachments */}
          {attachments && attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                Attachments ({attachments.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {attachments.map((attachment) => {
                  const isImage = attachment.mime_type.startsWith("image/");
                  const url = getAttachmentUrl(attachment.file_path);
                  return (
                    <a
                      key={attachment.id}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg border hover:bg-secondary/50 transition-colors flex items-center gap-2 text-sm"
                    >
                      {isImage ? (
                        <ImageIcon className="w-4 h-4 text-primary flex-shrink-0" />
                      ) : (
                        <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <span className="truncate">{attachment.file_name}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Replies */}
          {repliesLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : (
            <div className="space-y-3">
              {replies?.map((reply) => (
                <div
                  key={reply.id}
                  className={`p-4 rounded-lg ${
                    reply.is_admin
                      ? "bg-primary/10 border border-primary/20 ml-4"
                      : "bg-secondary/50 mr-4"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">
                      {reply.is_admin ? "Admin" : reply.profiles?.full_name || "Customer"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(reply.created_at), "MMM d 'at' h:mm a")}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                </div>
              ))}
            </div>
          )}

          {/* Admin Reply */}
          <div className="space-y-2 pt-4 border-t">
            <label className="text-sm font-medium">Send Reply as Admin</label>
            <Textarea
              placeholder="Type your response..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              rows={3}
            />
            <Button
              onClick={handleSendReply}
              disabled={!replyMessage.trim() || addReply.isPending}
              className="gap-2"
            >
              {addReply.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Send Reply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const AdminSupport = () => {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const { data: tickets, isLoading } = useAllTickets(statusFilter);

  const filteredTickets = tickets?.filter((ticket) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      ticket.subject.toLowerCase().includes(query) ||
      ticket.profiles?.email?.toLowerCase().includes(query) ||
      ticket.profiles?.full_name?.toLowerCase().includes(query) ||
      ticket.id.toLowerCase().includes(query)
    );
  });

  const ticketStats = {
    open: tickets?.filter((t) => t.status === "open").length || 0,
    inProgress: tickets?.filter((t) => t.status === "in_progress").length || 0,
    waiting: tickets?.filter((t) => t.status === "waiting_customer").length || 0,
    resolved: tickets?.filter((t) => t.status === "resolved" || t.status === "closed").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Support Management
          </h1>
          <p className="text-muted-foreground">
            Manage customer support tickets and respond to queries.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-card border"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-muted-foreground">Open</span>
            </div>
            <p className="text-2xl font-bold">{ticketStats.open}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl bg-card border"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="text-sm text-muted-foreground">In Progress</span>
            </div>
            <p className="text-2xl font-bold">{ticketStats.inProgress}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-card border"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-sm text-muted-foreground">Waiting</span>
            </div>
            <p className="text-2xl font-bold">{ticketStats.waiting}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-card border"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-muted-foreground">Resolved</span>
            </div>
            <p className="text-2xl font-bold">{ticketStats.resolved}</p>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tickets by subject, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tickets</SelectItem>
              {TICKET_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tickets Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-card border overflow-hidden"
        >
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : filteredTickets?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Ticket className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No tickets found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets?.map((ticket) => {
                  const statusInfo = TICKET_STATUSES.find((s) => s.value === ticket.status);
                  const priorityInfo = TICKET_PRIORITIES.find((p) => p.value === ticket.priority);
                  const categoryInfo = TICKET_CATEGORIES.find((c) => c.value === ticket.category);

                  return (
                    <TableRow key={ticket.id} className="cursor-pointer hover:bg-secondary/30">
                      <TableCell>
                        <div>
                          <p className="font-medium truncate max-w-[200px]">{ticket.subject}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            #{ticket.id.slice(0, 8)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{ticket.profiles?.full_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{ticket.profiles?.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{categoryInfo?.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityInfo?.color + " text-white text-xs"}>
                          {priorityInfo?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo?.color + " text-white text-xs"}>
                          {statusInfo?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(new Date(ticket.created_at), "MMM d, h:mm a")}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedTicket(ticket)}
                          className="gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </motion.div>

        {/* Ticket Management Dialog */}
        <TicketManageDialog
          ticket={selectedTicket}
          open={!!selectedTicket}
          onOpenChange={(open) => !open && setSelectedTicket(null)}
        />
      </div>
    </DashboardLayout>
  );
};

export default AdminSupport;
