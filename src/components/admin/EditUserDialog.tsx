import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, User, Wallet, Shield, Plus, Minus } from "lucide-react";

interface UserData {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  balance: number;
  role: string;
}

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserData | null;
}

export function EditUserDialog({ open, onOpenChange, user }: EditUserDialogProps) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState<"add" | "deduct">("add");
  const [adjustReason, setAdjustReason] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("user");

  useEffect(() => {
    if (user && open) {
      setFullName(user.full_name || "");
      setNewBalance(user.balance.toString());
      setSelectedRole(user.role);
      setAdjustAmount("");
      setAdjustReason("");
    }
  }, [user, open]);

  const updateProfile = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("user_id", user.user_id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update profile: ${error.message}`);
    },
  });

  const setBalance = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const balance = parseFloat(newBalance);
      if (isNaN(balance) || balance < 0) throw new Error("Invalid balance amount");

      const currentBalance = user.balance;
      const difference = balance - currentBalance;

      // Update wallet
      const { error } = await supabase
        .from("wallets")
        .update({ 
          balance,
          total_deposited: difference > 0 ? user.balance + difference : undefined
        })
        .eq("user_id", user.user_id);
      if (error) throw error;

      // If balance increased, create deposit transaction to trigger referral commission
      if (difference > 0) {
        const { error: txError } = await supabase
          .from("transactions")
          .insert({
            user_id: user.user_id,
            amount: difference,
            balance_after: balance,
            type: "deposit",
            description: "Admin balance set",
            status: "completed",
            payment_method: "admin_adjustment",
          });
        if (txError) throw txError;
      } else if (difference < 0) {
        // If balance decreased, log as withdrawal
        const { error: txError } = await supabase
          .from("transactions")
          .insert({
            user_id: user.user_id,
            amount: Math.abs(difference),
            balance_after: balance,
            type: "withdrawal",
            description: "Admin balance adjustment",
            status: "completed",
            payment_method: "admin_adjustment",
          });
        if (txError) throw txError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Balance updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update balance: ${error.message}`);
    },
  });

  const adjustBalance = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const amount = parseFloat(adjustAmount);
      if (isNaN(amount) || amount <= 0) throw new Error("Invalid adjustment amount");
      if (!adjustReason.trim()) throw new Error("Please provide a reason");

      const currentBalance = user.balance;
      const finalAmount = adjustType === "add" ? amount : -amount;
      const newBalanceValue = currentBalance + finalAmount;

      if (newBalanceValue < 0) throw new Error("Balance cannot go negative");

      // Update wallet
      const { error: walletError } = await supabase
        .from("wallets")
        .update({ 
          balance: newBalanceValue,
          total_deposited: adjustType === "add" 
            ? supabase.rpc ? undefined : undefined 
            : undefined
        })
        .eq("user_id", user.user_id);
      if (walletError) throw walletError;

      // Log transaction
      const { error: txError } = await supabase
        .from("transactions")
        .insert({
          user_id: user.user_id,
          amount: Math.abs(amount),
          balance_after: newBalanceValue,
          type: adjustType === "add" ? "deposit" : "withdrawal",
          description: `Admin adjustment: ${adjustReason}`,
          status: "completed",
          payment_method: "admin_adjustment",
        });
      if (txError) throw txError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(`Balance ${adjustType === "add" ? "added" : "deducted"} successfully`);
      setAdjustAmount("");
      setAdjustReason("");
    },
    onError: (error) => {
      toast.error(`Failed to adjust balance: ${error.message}`);
    },
  });

  const updateRole = useMutation({
    mutationFn: async () => {
      if (!user) return;

      // First, delete existing role
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", user.user_id);

      // Insert new role
      const { error } = await supabase
        .from("user_roles")
        .insert({
          user_id: user.user_id,
          role: selectedRole as "admin" | "moderator" | "user",
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-roles"] });
      toast.success("Role updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update role: ${error.message}`);
    },
  });

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Edit User
          </DialogTitle>
          <DialogDescription>
            {user.email}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" className="gap-1.5">
              <User className="h-3.5 w-3.5" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="wallet" className="gap-1.5">
              <Wallet className="h-3.5 w-3.5" />
              Wallet
            </TabsTrigger>
            <TabsTrigger value="role" className="gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              Role
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
              />
            </div>
            <Button 
              onClick={() => updateProfile.mutate()} 
              disabled={updateProfile.isPending}
              className="w-full"
            >
              {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Name
            </Button>
          </TabsContent>

          <TabsContent value="wallet" className="space-y-6 mt-4">
            {/* Set Balance */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Set Exact Balance</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                  <Input
                    type="number"
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    placeholder="0.00"
                    className="pl-7"
                    min={0}
                    step="0.01"
                  />
                </div>
                <Button 
                  onClick={() => setBalance.mutate()} 
                  disabled={setBalance.isPending}
                  variant="secondary"
                >
                  {setBalance.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Set
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Current: ₹{user.balance.toFixed(2)}</p>
            </div>

            <div className="border-t pt-4">
              <Label className="text-sm font-medium">Adjust Balance</Label>
              <div className="space-y-3 mt-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={adjustType === "add" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAdjustType("add")}
                    className="flex-1"
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Add
                  </Button>
                  <Button
                    type="button"
                    variant={adjustType === "deduct" ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => setAdjustType("deduct")}
                    className="flex-1"
                  >
                    <Minus className="mr-1.5 h-4 w-4" />
                    Deduct
                  </Button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                  <Input
                    type="number"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    placeholder="Amount to adjust"
                    className="pl-7"
                    min={0}
                    step="0.01"
                  />
                </div>
                <Textarea
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Reason for adjustment (required)..."
                  rows={2}
                />
                <Button 
                  onClick={() => adjustBalance.mutate()} 
                  disabled={adjustBalance.isPending || !adjustAmount || !adjustReason.trim()}
                  variant={adjustType === "deduct" ? "destructive" : "default"}
                  className="w-full"
                >
                  {adjustBalance.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {adjustType === "add" ? "Add" : "Deduct"} ${adjustAmount || "0.00"}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="role" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>User Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Current role: <span className="font-medium">{user.role}</span>
              </p>
            </div>
            <Button 
              onClick={() => updateRole.mutate()} 
              disabled={updateRole.isPending || selectedRole === user.role}
              className="w-full"
            >
              {updateRole.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Role
            </Button>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
