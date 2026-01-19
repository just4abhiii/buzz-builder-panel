import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { motion } from "framer-motion";
import {
  MessageCircle,
  Mail,
  Phone,
  Clock,
  Send,
  Loader2,
  HelpCircle,
  FileText,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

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
  {
    question: "Can I cancel my order?",
    answer: "Orders can only be cancelled if they haven't started processing yet. Once an order starts, it cannot be cancelled but may be refunded if there are issues.",
  },
  {
    question: "How do I get API access?",
    answer: "API access is available for all users. Go to Dashboard > API Access to get your API key and documentation.",
  },
];

const Support = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    orderId: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.category || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    toast.success("Support ticket submitted successfully! We'll respond within 24 hours.");
    setFormData({ subject: "", category: "", orderId: "", message: "" });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Support Center
          </h1>
          <p className="text-muted-foreground">
            Get help with your orders or ask any questions.
          </p>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl bg-card border border-border"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Live Chat</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Chat with our support team in real-time
            </p>
            <Button variant="outline" size="sm" className="w-full">
              Start Chat
            </Button>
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
            <p className="text-sm text-muted-foreground mb-4">
              support@smmpro.com
            </p>
            <Button variant="outline" size="sm" className="w-full" asChild>
              <a href="mailto:support@smmpro.com">Send Email</a>
            </Button>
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
            <p className="text-sm text-muted-foreground mb-4">
              Average: 2-4 hours
            </p>
            <div className="text-xs text-muted-foreground">
              24/7 Support Available
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* FAQ Section */}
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

            <div className="mt-6 p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">Documentation</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Check our API docs and guides for detailed information.
              </p>
              <Button variant="outline" size="sm" className="gap-2">
                View Docs
                <ExternalLink className="w-3 h-3" />
              </Button>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-xl bg-card p-6 border border-border"
          >
            <div className="flex items-center gap-2 mb-6">
              <Send className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                Submit a Ticket
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  placeholder="Brief description of your issue"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="order">Order Issue</SelectItem>
                      <SelectItem value="payment">Payment Issue</SelectItem>
                      <SelectItem value="refund">Refund Request</SelectItem>
                      <SelectItem value="api">API Support</SelectItem>
                      <SelectItem value="account">Account Issue</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orderId">Order ID (Optional)</Label>
                  <Input
                    id="orderId"
                    placeholder="e.g., ORD-12345"
                    value={formData.orderId}
                    onChange={(e) =>
                      setFormData({ ...formData, orderId: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  placeholder="Describe your issue in detail..."
                  rows={5}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                />
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="w-full gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Ticket
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Support;
