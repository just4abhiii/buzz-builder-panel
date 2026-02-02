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
import { Edit2, Loader2, Clock, AlertCircle, Zap, RefreshCw, XCircle, Ban, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  const [quantityPerRun, setQuantityPerRun] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const updateOrder = useUpdateOrder();

  useEffect(() => {
    if (order) {
      setDripEnabled(order.is_drip_feed || false);
      setDripRuns(order.drip_runs?.toString() || "");
      setDripInterval(order.drip_interval?.toString() || "");
      setIntervalUnit(order.drip_interval_unit || "minutes");
      
      // Calculate quantity per run from existing data
      const currentQtyPerRun = order.drip_quantity_per_run || 
        (order.drip_runs && order.drip_runs > 0 ? Math.floor(order.quantity / order.drip_runs) : order.quantity);
      setQuantityPerRun(currentQtyPerRun.toString());
    }
  }, [order]);

  // Clear error when dialog opens/closes
  useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  if (!order) return null;

  const canEdit = order.status === "pending" || 
    (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

  const handleSave = async () => {
    const runs = parseInt(dripRuns) || 0;
    const qtyPerRun = parseInt(quantityPerRun) || 0;

    // Clear previous error
    setErrorMessage(null);

    try {
      await updateOrder.mutateAsync({
        id: order.id,
        is_drip_feed: dripEnabled,
        drip_runs: dripEnabled ? runs : null,
        drip_interval: dripEnabled ? parseInt(dripInterval) || null : null,
        drip_interval_unit: dripEnabled ? intervalUnit : null,
        drip_quantity_per_run: dripEnabled ? qtyPerRun : null,
      });
      onOpenChange(false);
    } catch (err) {
      // Show error in dialog instead of just toast
      const message = err instanceof Error ? err.message : "Failed to update order";
      setErrorMessage(message);
      // Toast is also shown by the mutation's onError
    }
  };

  const runs = parseInt(dripRuns) || 0;
  const qtyPerRun = parseInt(quantityPerRun) || 0;
  const newTotal = runs * qtyPerRun;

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

        {/* Error Banner */}
        {errorMessage && (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <XCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-destructive font-medium">Update Failed</p>
              <p className="text-xs text-muted-foreground mt-1">{errorMessage}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => setErrorMessage(null)}
            >
              Dismiss
            </Button>
          </div>
        )}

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
                Original: {order.quantity.toLocaleString()} items • ${Number(order.price).toFixed(2)}
              </p>
            </div>

            {/* Provider Warning for active orders */}
            {order.provider_order_id && (
              <div className="space-y-2">
                {/* Cancel Limitation Badge */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 gap-1.5">
                    <Ban className="w-3 h-3" />
                    Provider Cancel Limited
                  </Badge>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-5 w-5">
                          <Info className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs text-xs">
                        <p>
                          Some providers don't allow cancellation once an order is active. 
                          If editing fails, wait for the current order to complete before making changes.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {/* Warning Message */}
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs">
                  <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-amber-700 dark:text-amber-400 font-medium">
                      Active Order – Editing May Be Restricted
                    </p>
                    <p className="text-muted-foreground">
                      This order is already submitted to the provider. Editing will attempt to cancel and replace it. 
                      If the provider doesn't allow cancellation, you'll need to wait for the current order to complete.
                    </p>
                  </div>
                </div>
              </div>
            )}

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
                {/* Quantity Per Run */}
                <div className="space-y-2">
                  <Label htmlFor="edit-qty-per-run" className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    Quantity Per Run
                  </Label>
                  <Input
                    id="edit-qty-per-run"
                    type="number"
                    value={quantityPerRun}
                    onChange={(e) => setQuantityPerRun(e.target.value)}
                    min={1}
                    placeholder="e.g., 200"
                  />
                  <p className="text-xs text-muted-foreground">
                    How many views/likes per batch
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Number of Runs */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-runs" className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-primary" />
                      Total Runs
                    </Label>
                    <Input
                      id="edit-runs"
                      type="number"
                      value={dripRuns}
                      onChange={(e) => setDripRuns(e.target.value)}
                      min={2}
                      max={100}
                    />
                  </div>
                  
                  {/* Interval */}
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
                        <SelectTrigger className="w-20">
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

                {/* New Total Preview */}
                {runs > 0 && qtyPerRun > 0 && (
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Per Run:</span>
                      <span className="font-medium">{qtyPerRun.toLocaleString()} items</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Runs:</span>
                      <span className="font-medium">{runs}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Interval:</span>
                      <span className="font-medium">{dripInterval} {intervalUnit}</span>
                    </div>
                    <div className="border-t border-primary/20 pt-1 mt-1 flex justify-between">
                      <span className="text-muted-foreground">New Total:</span>
                      <span className="font-semibold text-primary">{newTotal.toLocaleString()} items</span>
                    </div>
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