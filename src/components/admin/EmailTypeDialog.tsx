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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";
import { EmailType, CreateEmailTypeInput } from "@/hooks/useEmailTypes";
import IconPicker from "./IconPicker";

const COLOR_OPTIONS = [
  { value: "bg-blue-500", label: "Blue", preview: "bg-blue-500" },
  { value: "bg-green-500", label: "Green", preview: "bg-green-500" },
  { value: "bg-purple-500", label: "Purple", preview: "bg-purple-500" },
  { value: "bg-pink-500", label: "Pink", preview: "bg-pink-500" },
  { value: "bg-amber-500", label: "Amber", preview: "bg-amber-500" },
  { value: "bg-red-500", label: "Red", preview: "bg-red-500" },
  { value: "bg-cyan-500", label: "Cyan", preview: "bg-cyan-500" },
  { value: "bg-orange-500", label: "Orange", preview: "bg-orange-500" },
];

interface EmailTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emailType: EmailType | null;
  onSave: (data: CreateEmailTypeInput) => void;
  isLoading: boolean;
}

const EmailTypeDialog = ({
  open,
  onOpenChange,
  emailType,
  onSave,
  isLoading,
}: EmailTypeDialogProps) => {
  const [form, setForm] = useState<CreateEmailTypeInput>({
    name: "",
    value: "",
    icon: "📧",
    color: "bg-blue-500",
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    if (emailType) {
      setForm({
        name: emailType.name,
        value: emailType.value,
        icon: emailType.icon || "📧",
        color: emailType.color || "bg-blue-500",
        is_active: emailType.is_active ?? true,
        sort_order: emailType.sort_order ?? 0,
      });
    } else {
      setForm({
        name: "",
        value: "",
        icon: "📧",
        color: "bg-blue-500",
        is_active: true,
        sort_order: 0,
      });
    }
  }, [emailType, open]);

  // Auto-generate value from name
  const handleNameChange = (name: string) => {
    const value = name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "_")
      .substring(0, 50);
    setForm((f) => ({ ...f, name, value: emailType ? f.value : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  const isValid = form.name.trim() && form.value.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{emailType ? "Edit Email Type" : "Create Email Type"}</DialogTitle>
          <DialogDescription>
            {emailType ? "Update email type details" : "Create a new category like Gmail labels"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              placeholder="e.g., Special Offer"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </div>

          {/* Value (key) */}
          <div className="space-y-2">
            <Label>Value (unique key)</Label>
            <Input
              placeholder="e.g., special_offer"
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
              disabled={!!emailType}
              className={emailType ? "opacity-60" : ""}
            />
            {emailType && (
              <p className="text-xs text-muted-foreground">Value cannot be changed after creation</p>
            )}
          </div>

          {/* Icon Picker */}
          <div className="space-y-2">
            <Label>Icon</Label>
            <IconPicker
              value={form.icon || "📧"}
              onChange={(icon) => setForm((f) => ({ ...f, icon }))}
            />
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label>Badge Color</Label>
            <Select
              value={form.color}
              onValueChange={(color) => setForm((f) => ({ ...f, color }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COLOR_OPTIONS.map((color) => (
                  <SelectItem key={color.value} value={color.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded ${color.preview}`} />
                      <span>{color.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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

          {/* Active Toggle */}
          <div className="flex items-center justify-between py-2">
            <Label>Active</Label>
            <Switch
              checked={form.is_active}
              onCheckedChange={(is_active) => setForm((f) => ({ ...f, is_active }))}
            />
          </div>

          {/* Preview */}
          <div className="p-3 rounded-xl bg-muted/50 border">
            <Label className="text-xs text-muted-foreground">Preview</Label>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xl">{form.icon}</span>
              <span className={`px-2 py-0.5 rounded text-white text-sm ${form.color}`}>
                {form.name || "Type Name"}
              </span>
            </div>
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
                  {emailType ? "Update" : "Create"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EmailTypeDialog;
