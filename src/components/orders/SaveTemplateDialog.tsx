import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Save, Loader2 } from "lucide-react";
import { useCreateUserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";

interface SaveTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateData: {
    service_id?: string;
    quantity_per_interval?: number;
    drip_interval?: number;
    drip_interval_unit?: "minutes" | "hours" | "days";
  };
}

const SaveTemplateDialog = ({ open, onOpenChange, templateData }: SaveTemplateDialogProps) => {
  const [name, setName] = useState("");
  const createSpeedTemplate = useCreateUserSpeedTemplate();

  const handleSave = async () => {
    if (!name.trim()) return;

    // 🚀 INSTANT: Close dialog and show success immediately
    const savedName = name.trim();
    setName("");
    onOpenChange(false);
    
    // Fire-and-forget: Process in background
    createSpeedTemplate.mutateAsync({
      name: savedName,
      quantity_per_interval: templateData.quantity_per_interval || 100,
      interval_value: templateData.drip_interval || 30,
      interval_unit: templateData.drip_interval_unit || "minutes",
      icon: "zap",
      color: "primary",
      service_id: templateData.service_id || null,
    }).catch(() => {
      // Error already handled by hook's onError
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save className="w-5 h-5 text-primary" />
            Save as Template
          </DialogTitle>
          <DialogDescription>
            Save this drip-feed configuration to reuse it for future orders.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="template-name">Template Name</Label>
            <Input
              id="template-name"
              placeholder="e.g., Daily Instagram Boost"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="p-3 rounded-lg bg-muted/50 text-sm space-y-1">
            <p className="font-medium">Configuration:</p>
            <p className="text-muted-foreground">
              {templateData.quantity_per_interval || 100} per interval, every {templateData.drip_interval || 30}{" "}
              {templateData.drip_interval_unit || "minutes"}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={!name.trim() || createSpeedTemplate.isPending}
          >
            {createSpeedTemplate.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4 mr-1" />
                Save Template
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SaveTemplateDialog;