import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Search, Loader2, Mail, Calendar, Wallet, Pencil } from "lucide-react";
import { format } from "date-fns";
import { EditUserDialog } from "@/components/admin/EditUserDialog";

const formatJoinedDate = (value: string | null | undefined) => {
  if (!value) return "Unknown";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return format(date, "MMM d, yyyy");
};

interface UserProfile {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  created_at: string | null;
}

interface UserWallet {
  user_id: string;
  balance: number;
}

interface UserRole {
  user_id: string;
  role: string;
}

interface EditableUser {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  balance: number;
  role: string;
}

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<EditableUser | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { data: profiles, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as UserProfile[];
    },
    staleTime: 300_000, // 5 minutes
    gcTime: 600_000, // 10 minutes
  });

  const { data: wallets } = useQuery({
    queryKey: ["admin-wallets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallets")
        .select("user_id, balance");

      if (error) throw error;
      return data as UserWallet[];
    },
    staleTime: 300_000,
    gcTime: 600_000,
  });

  const { data: userRoles } = useQuery({
    queryKey: ["admin-user-roles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (error) throw error;
      return data as UserRole[];
    },
    staleTime: 300_000,
    gcTime: 600_000,
  });

  const getWalletBalance = (userId: string) => {
    const wallet = wallets?.find(w => w.user_id === userId);
    return wallet?.balance || 0;
  };

  const getUserRole = (userId: string) => {
    const role = userRoles?.find(r => r.user_id === userId);
    return role?.role || "user";
  };

  const handleEditUser = (user: UserProfile) => {
    setEditingUser({
      id: user.id,
      user_id: user.user_id,
      email: user.email,
      full_name: user.full_name,
      balance: getWalletBalance(user.user_id),
      role: getUserRole(user.user_id),
    });
    setEditDialogOpen(true);
  };

  const filteredUsers = profiles?.filter(user => 
    user.email?.toLowerCase().includes(search.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Users</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Manage registered users
            </p>
          </div>
          <Badge variant="secondary" className="w-fit text-xs sm:text-sm">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
            {profiles?.length || 0} Total Users
          </Badge>
        </div>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Users className="h-4 w-4 sm:h-5 sm:w-5" />
              User Management
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              View and manage all registered users
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {/* Search */}
            <div className="mb-4">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-11 sm:h-10 text-base sm:text-sm touch-manipulation"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {/* Mobile Cards View */}
                <div className="grid gap-3 sm:hidden">
                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-10 bg-secondary/30 rounded-xl text-muted-foreground">
                      No users found
                    </div>
                  ) : (
                    filteredUsers.map((user) => (
                      <div key={user.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-foreground truncate">
                              {user.full_name || "No name"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {user.email}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 h-9 w-9 touch-manipulation"
                            onClick={() => handleEditUser(user)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-secondary/50 rounded-lg py-2 px-3">
                            <p className="text-[10px] text-muted-foreground uppercase">Role</p>
                            <Badge 
                              variant={getUserRole(user.user_id) === "admin" ? "default" : "secondary"}
                              className="mt-1 text-[10px]"
                            >
                              {getUserRole(user.user_id)}
                            </Badge>
                          </div>
                          <div className="bg-secondary/50 rounded-lg py-2 px-3">
                            <p className="text-[10px] text-muted-foreground uppercase">Balance</p>
                            <p className="text-sm font-semibold text-foreground font-mono">
                              ₹{getWalletBalance(user.user_id).toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <span className="text-[10px] text-muted-foreground">
                            Joined {formatJoinedDate(user.created_at)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View */}
                <div className="rounded-md border overflow-x-auto hidden sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead className="hidden md:table-cell">Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead className="hidden lg:table-cell">Joined</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No users found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{user.full_name || "No name"}</p>
                                <p className="text-xs text-muted-foreground md:hidden">
                                  {user.email}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <div className="flex items-center gap-1.5 text-sm">
                                <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                                {user.email}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={getUserRole(user.user_id) === "admin" ? "default" : "secondary"}
                              >
                                {getUserRole(user.user_id)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 font-mono text-sm">
                                <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
                                ₹{getWalletBalance(user.user_id).toFixed(2)}
                              </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatJoinedDate(user.created_at)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditUser(user)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <EditUserDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        user={editingUser}
      />
    </DashboardLayout>
  );
}
