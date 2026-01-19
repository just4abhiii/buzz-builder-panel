import { useState, useRef } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Mail,
  Clock,
  Send,
  Loader2,
  HelpCircle,
  FileText,
  ExternalLink,
  Ticket,
  Eye,
  Plus,
  Paperclip,
  X,
  Image as ImageIcon,
  File,
} from "lucide-react";
import { toast } from "sonner";
import { useOrders } from "@/hooks/useOrders";
import {
  useUserTickets,
  useCreateTicket,
  useTicketReplies,
  useAddReply,
  useTicketAttachments,
  getAttachmentUrl,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  SupportTicket,
} from "@/hooks/useSupportTickets";
import { format } from "date-fns";

const faqs = [
  {
    question: "How long does it take for my order to start?",
    answer: "Most orders start within 0-15 minutes after placing. Some services may take up to 1-2 hours depending on the current load and service type.",
  },
  {
    question: "What is drip-feed and how does it work?",
    answer: "Drip-feed allows you to spread your order over time for more natural growth. For example, instead of getting 1000 followers at once, you can get 100 followers every hour for 10 hours.",
  },
  {
    question: "Is it safe to use your services?",
    answer: "Yes! We use high-quality services that comply with platform guidelines. We also recommend using drip-feed for more natural growth patterns.",
  },
  {
    question: "What happens if my order fails or is incomplete?",
    answer: "If your order fails or doesn't complete, the remaining amount will be refunded to your wallet balance automatically. You can then use it for new orders.",
  },
  {
    question: "How can I add funds to my wallet?",
    answer: "You can add funds using Credit Card (Stripe), PayPal, Cryptocurrency, or UPI. Go to the Wallet page and select your preferred payment method.",
  },
  {
    question: "Do you offer refunds?",
    answer: "Yes, we offer refunds for orders that fail to start within 48 hours or don't deliver as promised. Refunds are credited to your wallet balance.",
  },
];

const TicketViewDialog = ({ 
  ticket, 
  open, 
  onOpenChange 
}: { 
  ticket: SupportTicket | null; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) => {
  const [replyMessage, setReplyMessage] = useState("");
  const { data: replies, isLoading: repliesLoading } = useTicketReplies(ticket?.id || "");
  const { data: attachments } = useTicketAttachments(ticket?.id || "");
  const addReply = useAddReply();

  const handleSendReply = async () => {
    if (!ticket || !replyMessage.trim()) return;
    
    await addReply.mutateAsync({
      ticketId: ticket.id,
      message: replyMessage.trim(),
      isAdmin: false,
    });
    setReplyMessage("");
  };

  if (!ticket) return null;

  const statusInfo = TICKET_STATUSES.find(s => s.value === ticket.status);
  const priorityInfo = TICKET_PRIORITIES.find(p => p.value === ticket.priority);
  const categoryInfo = TICKET_CATEGORIES.find(c => c.value === ticket.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5" />
            {ticket.subject}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Ticket Info */}
          <div className="flex flex-wrap gap-2">
            <Badge className={statusInfo?.color}>{statusInfo?.label}</Badge>
            <Badge variant="outline">{categoryInfo?.label}</Badge>
            <Badge variant="outline" className={priorityInfo?.color + " text-white"}>
              {priorityInfo?.label} Priority
            </Badge>
          </div>

          {ticket.orders && (
            <div className="p-3 rounded-lg bg-secondary/50 text-sm">
              <span className="text-muted-foreground">Related Order:</span>{" "}
              <span className="font-mono">{ticket.orders.id.slice(0, 8)}</span> - {ticket.orders.services?.name}
            </div>
          )}

          {/* Original Message */}
          <div className="p-4 rounded-lg bg-card border">
            <p className="text-sm text-muted-foreground mb-1">
              {format(new Date(ticket.created_at), "MMM d, yyyy 'at' h:mm a")}
            </p>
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
                      {reply.is_admin ? "Support Team" : "You"}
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

          {/* Reply Input - Only if ticket is not closed */}
          {ticket.status !== "closed" && ticket.status !== "resolved" && (
            <div className="space-y-2 pt-4 border-t">
              <Textarea
                placeholder="Type your reply..."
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
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Support = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    orderId: "",
    message: "",
    priority: "normal",
  });

  const { data: orders } = useOrders();
  const { data: tickets, isLoading: ticketsLoading } = useUserTickets();
  const createTicket = useCreateTicket();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files).filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      if (!validTypes.includes(file.type)) {
        toast.error(`${file.name}: Invalid file type. Only images and PDFs allowed.`);
        return false;
      }
      if (file.size > maxSize) {
        toast.error(`${file.name}: File too large. Max 5MB allowed.`);
        return false;
      }
      return true;
    });

    setAttachments(prev => [...prev, ...newFiles].slice(0, 5)); // Max 5 files
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.category || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }

    await createTicket.mutateAsync({
      subject: formData.subject,
      category: formData.category,
      order_id: formData.orderId || null,
      message: formData.message,
      priority: formData.priority,
      attachments: attachments,
    });

    setFormData({ subject: "", category: "", orderId: "", message: "", priority: "normal" });
    setAttachments([]);
    setShowForm(false);
  };

  const openTicketsCount = tickets?.filter(t => t.status === "open" || t.status === "in_progress").length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Support Center
            </h1>
            <p className="text-muted-foreground">
              Get help with your orders or ask any questions.
            </p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            New Ticket
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl bg-card border border-border"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <Ticket className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Open Tickets</h3>
            <p className="text-2xl font-bold text-primary">{openTicketsCount}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-xl bg-card border border-border"
          >
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-success" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Email Support</h3>
            <p className="text-sm text-muted-foreground mb-2">support@digitalfame.store</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-xl bg-card border border-border"
          >
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Response Time</h3>
            <p className="text-sm text-muted-foreground">Average: 2-4 hours</p>
            <p className="text-xs text-muted-foreground">24/7 Support</p>
          </motion.div>
        </div>

        {/* My Tickets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-card p-6 border border-border"
        >
          <div className="flex items-center gap-2 mb-6">
            <Ticket className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">My Tickets</h2>
          </div>

          {ticketsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : tickets?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Ticket className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No support tickets yet</p>
              <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)}>
                Create Your First Ticket
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets?.map((ticket) => {
                const statusInfo = TICKET_STATUSES.find(s => s.value === ticket.status);
                const categoryInfo = TICKET_CATEGORIES.find(c => c.value === ticket.category);
                return (
                  <div
                    key={ticket.id}
                    className="p-4 rounded-lg border hover:bg-secondary/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{ticket.subject}</h4>
                        <p className="text-sm text-muted-foreground truncate">
                          {categoryInfo?.label} • {format(new Date(ticket.created_at), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusInfo?.color + " text-white text-xs"}>
                          {statusInfo?.label}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl bg-card p-6 border border-border"
        >
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">
              Frequently Asked Questions
            </h2>
          </div>

          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border rounded-lg px-4"
              >
                <AccordionTrigger className="text-sm text-left hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>

        {/* New Ticket Dialog */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Send className="w-5 h-5 text-primary" />
                Submit a Support Ticket
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Issue Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select issue type" />
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderId">Related Order (Optional)</Label>
                <Select
                  value={formData.orderId || "none"}
                  onValueChange={(value) => setFormData({ ...formData, orderId: value === "none" ? "" : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific order</SelectItem>
                    {orders?.map((order) => (
                      <SelectItem key={order.id} value={order.id}>
                        #{order.id.slice(0, 8)} - {(order as any).services?.name || "Order"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    placeholder="Brief description"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  placeholder="Describe your issue in detail..."
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              {/* File Attachments */}
              <div className="space-y-2">
                <Label>Attachments (Optional)</Label>
                <div className="flex flex-wrap gap-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50 text-sm"
                    >
                      {file.type.startsWith('image/') ? (
                        <ImageIcon className="w-4 h-4 text-primary" />
                      ) : (
                        <File className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="truncate max-w-[150px]">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={attachments.length >= 5}
                  className="gap-2"
                >
                  <Paperclip className="w-4 h-4" />
                  {attachments.length >= 5 ? "Max 5 files" : "Attach Files"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Max 5 files. Images (JPG, PNG, GIF, WebP) and PDFs up to 5MB each.
                </p>
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="w-full gap-2"
                disabled={createTicket.isPending}
              >
                {createTicket.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Ticket
                  </>
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* View Ticket Dialog */}
        <TicketViewDialog
          ticket={selectedTicket}
          open={!!selectedTicket}
          onOpenChange={(open) => !open && setSelectedTicket(null)}
        />
      </div>
    </DashboardLayout>
  );
};

export default Support;
