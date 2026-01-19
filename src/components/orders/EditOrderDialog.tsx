import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit2, Loader2, Clock, AlertCircle } from "lucide-react";
import { useUpdateOrder } from "@/hooks/useUpdateOrder";
import { Order } from "@/hooks/useOrders";

interface EditOrderDialogProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditOrderDialog = ({ order, open, onOpenChange }: EditOrderDialogProps) => {
  const [dripEnabled, setDripEnabled] = useState(false);
  const [dripRuns, setDripRuns] = useState("");
  const [dripInterval, setDripInterval] = useState("");
  const [intervalUnit, setIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");
  
  const updateOrder = useUpdateOrder();

  useEffect(() => {
    if (order) {
      setDripEnabled(order.is_drip_feed || false);
      setDripRuns(order.drip_runs?.toString() || "");
      setDripInterval(order.drip_interval?.toString() || "");
      setIntervalUnit(order.drip_interval_unit || "minutes");
    }
  }, [order]);

  if (!order) return null;

  const canEdit = order.status === "pending" || 
    (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

  const handleSave = async () => {
    await updateOrder.mutateAsync({
      id: order.id,
      is_drip_feed: dripEnabled,
      drip_runs: dripEnabled ? parseInt(dripRuns) || null : null,
      drip_interval: dripEnabled ? parseInt(dripInterval) || null : null,
      drip_interval_unit: dripEnabled ? intervalUnit : null,
    });
    onOpenChange(false);
  };

  const perBatch = dripEnabled && parseInt(dripRuns) > 0 
    ? Math.floor(order.quantity / parseInt(dripRuns)) 
    : order.quantity;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit2 className="w-5 h-5 text-primary" />
            Edit Order Settings
          </DialogTitle>
          <DialogDescription>
            Modify drip-feed settings for order #{order.id.slice(0, 8)}
          </DialogDescription>
        </DialogHeader>

        {!canEdit ? (
          <div className="py-6">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20">
              <AlertCircle className="w-5 h-5 text-warning mt-0.5" />
              <div>
                <p className="font-medium text-warning">Cannot Edit This Order</p>
                <p className="text-sm text-muted-foreground mt-1">
                  This order has already started processing and cannot be modified. 
                  Only pending orders or orders that haven't started delivery can be edited.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5 py-4">
            {/* Order Info */}
            <div className="p-3 rounded-lg bg-muted/50 text-sm">
              <p className="font-medium">{order.services?.name}</p>
              <p className="text-muted-foreground">
                {order.quantity.toLocaleString()} items • ${Number(order.price).toFixed(2)}
              </p>
            </div>

            {/* Drip Feed Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <Label htmlFor="drip-toggle">Enable Drip-Feed</Label>
              </div>
              <Switch
                id="drip-toggle"
                checked={dripEnabled}
                onCheckedChange={setDripEnabled}
              />
            </div>

            {dripEnabled && (
              <div className="space-y-4 pt-2 border-t border-border">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-runs">Number of Batches</Label>
                    <Input
                      id="edit-runs"
                      type="number"
                      value={dripRuns}
                      onChange={(e) => setDripRuns(e.target.value)}
                      min={2}
                      max={100}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-interval">Interval</Label>
                    <div className="flex gap-2">
                      <Input
                        id="edit-interval"
                        type="number"
                        value={dripInterval}
                        onChange={(e) => setDripInterval(e.target.value)}
                        min={1}
                        className="flex-1"
                      />
                      <Select value={intervalUnit} onValueChange={(v) => setIntervalUnit(v as typeof intervalUnit)}>
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minutes">Min</SelectItem>
                          <SelectItem value="hours">Hr</SelectItem>
                          <SelectItem value="days">Day</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {parseInt(dripRuns) > 0 && (
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm">
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">~{perBatch.toLocaleString()}</span> items 
                      per batch × <span className="font-medium text-foreground">{dripRuns}</span> batches
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {canEdit && (
            <Button onClick={handleSave} disabled={updateOrder.isPending}>
              {updateOrder.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save Changes"
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditOrderDialog;
