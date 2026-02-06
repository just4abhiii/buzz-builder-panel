import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Save } from "lucide-react";
import { EmailTemplate, CreateTemplateInput } from "@/hooks/useEmailTemplates";

const ICONS = ["🚀", "🔧", "⭐", "📢", "🎁", "🔐", "💎", "🔥", "✨", "📧", "🎉", "💰"];

const EMAIL_TYPES = [
  { value: "announcement", label: "🚀 Announcement" },
  { value: "maintenance", label: "🔧 Maintenance" },
  { value: "service_launch", label: "⭐ Service Launch" },
  { value: "general", label: "📢 General" },
];

interface EmailTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: EmailTemplate | null;
  onSave: (data: CreateTemplateInput) => void;
  isLoading: boolean;
}

const EmailTemplateDialog = ({
  open,
  onOpenChange,
  template,
  onSave,
  isLoading,
}: EmailTemplateDialogProps) => {
  const [form, setForm] = useState<CreateTemplateInput>({
    name: "",
    icon: "📧",
    email_type: "general",
    subject: "",
    heading: "",
    content: "",
    cta_text: "",
    cta_url: "",
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    if (template) {
      setForm({
        name: template.name,
        icon: template.icon,
        email_type: template.email_type,
        subject: template.subject,
        heading: template.heading,
        content: template.content,
        cta_text: template.cta_text || "",
        cta_url: template.cta_url || "",
        is_active: template.is_active,
        sort_order: template.sort_order,
      });
    } else {
      setForm({
        name: "",
        icon: "📧",
        email_type: "general",
        subject: "",
        heading: "",
        content: "",
        cta_text: "",
        cta_url: "",
        is_active: true,
        sort_order: 0,
      });
    }
  }, [template, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  const isValid = form.name.trim() && form.subject.trim() && form.heading.trim() && form.content.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{template ? "Edit Template" : "Create New Template"}</DialogTitle>
          <DialogDescription>
            {template ? "Update email template details" : "Create a reusable email template"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name and Icon */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-2">
              <Label>Template Name</Label>
              <Input
                placeholder="e.g., New Feature"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Icon</Label>
              <Select
                value={form.icon}
                onValueChange={(value) => setForm((f) => ({ ...f, icon: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ICONS.map((icon) => (
                    <SelectItem key={icon} value={icon}>
                      <span className="text-lg">{icon}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Email Type */}
          <div className="space-y-2">
            <Label>Email Type</Label>
            <Select
              value={form.email_type}
              onValueChange={(value) => setForm((f) => ({ ...f, email_type: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label>Subject Line</Label>
            <Input
              placeholder="Email subject line"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <Label>Email Heading</Label>
            <Input
              placeholder="Main heading in email"
              value={form.heading}
              onChange={(e) => setForm((f) => ({ ...f, heading: e.target.value }))}
            />
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label>Email Content</Label>
            <Textarea
              placeholder="Write your email content here..."
              className="min-h-[200px]"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>

          {/* CTA */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>CTA Button Text (Optional)</Label>
              <Input
                placeholder="e.g., Try It Now"
                value={form.cta_text || ""}
                onChange={(e) => setForm((f) => ({ ...f, cta_text: e.target.value || null }))}
              />
            </div>
            <div className="space-y-2">
              <Label>CTA URL (Optional)</Label>
              <Input
                placeholder="https://..."
                value={form.cta_url || ""}
                onChange={(e) => setForm((f) => ({ ...f, cta_url: e.target.value || null }))}
              />
            </div>
          </div>

          {/* Sort Order */}
          <div className="space-y-2">
            <Label>Sort Order</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid || isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {template ? "Update" : "Create"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EmailTemplateDialog;
