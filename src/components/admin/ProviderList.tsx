import { useState, useEffect, memo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Provider } from "@/hooks/useProviders";
import { supabase } from "@/integrations/supabase/client";
import { Edit, Trash2, RefreshCw, Loader2, Eye, EyeOff, Wallet, AlertCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface ProviderListProps {
  providers: Provider[];
  onEdit: (provider: Provider) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

interface BalanceState {
  loading: boolean;
  balance: string | null;
  error: string | null;
}

// Mobile card component
const ProviderCard = memo(({
  provider,
  balance,
  showApiKey,
  onToggleApiKey,
  onRefreshBalance,
  onEdit,
  onDelete,
}: {
  provider: Provider;
  balance: BalanceState | undefined;
  showApiKey: boolean;
  onToggleApiKey: () => void;
  onRefreshBalance: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const maskApiKey = (key: string) => {
    if (key.length <= 8) return "••••••••";
    return key.slice(0, 4) + "••••" + key.slice(-4);
  };

  const renderBalance = () => {
    if (!provider.is_active) {
      return <span className="text-muted-foreground text-xs">Inactive</span>;
    }

    if (!balance || balance.loading) {
      return <Skeleton className="h-5 w-16" />;
    }

    if (balance.error) {
      return (
        <div className="flex items-center gap-1 text-destructive">
          <AlertCircle className="h-3 w-3" />
          <span className="text-xs">Error</span>
        </div>
      );
    }

    const balanceNum = parseFloat(balance.balance || "0");
    const isLow = balanceNum < 10;

    return (
      <div className={`flex items-center gap-1.5 font-mono text-sm ${isLow ? 'text-amber-600' : 'text-emerald-600'}`}>
        <Wallet className="h-3.5 w-3.5" />
        <span className="font-semibold">₹{balanceNum.toFixed(2)}</span>
      </div>
    );
  };

  return (
    <Card className="touch-manipulation">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold truncate">{provider.name}</h3>
              <Badge variant={provider.is_active ? "default" : "secondary"} className="flex-shrink-0">
                {provider.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground font-mono mb-2">{provider.id}</p>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <ExternalLink className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{provider.api_url}</span>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <code className="text-xs bg-muted px-2 py-1 rounded truncate max-w-[180px]">
                {showApiKey ? provider.api_key : maskApiKey(provider.api_key)}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0 touch-manipulation"
                onClick={onToggleApiKey}
              >
                {showApiKey ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Balance:</span>
              {renderBalance()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 pt-3 border-t">
          {provider.is_active && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 touch-manipulation"
              onClick={onRefreshBalance}
              disabled={balance?.loading}
            >
              {balance?.loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh
                </>
              )}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="flex-1 touch-manipulation"
            onClick={onEdit}
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive touch-manipulation"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});
ProviderCard.displayName = "ProviderCard";

export function ProviderList({
  providers,
  onEdit,
  onDelete,
  isDeleting,
}: ProviderListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({});
  const [balances, setBalances] = useState<Record<string, BalanceState>>({});
  const [refreshingAll, setRefreshingAll] = useState(false);

  useEffect(() => {
    if (providers.length > 0) {
      fetchAllBalances();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers.length]);

  const fetchBalance = useCallback(async (providerId: string) => {
    setBalances(prev => ({
      ...prev,
      [providerId]: { loading: true, balance: null, error: null }
    }));

    try {
      const { data, error } = await supabase.functions.invoke("get-provider-balance", {
        body: { provider_id: providerId },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setBalances(prev => ({
        ...prev,
        [providerId]: { loading: false, balance: data.balance, error: null }
      }));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch";
      setBalances(prev => ({
        ...prev,
        [providerId]: { loading: false, balance: null, error: errorMessage }
      }));
    }
  }, []);

  const fetchAllBalances = useCallback(async () => {
    setRefreshingAll(true);
    const activeProviders = providers.filter(p => p.is_active);
    
    await Promise.all(activeProviders.map(p => fetchBalance(p.id)));
    setRefreshingAll(false);
    toast.success("Balances refreshed");
  }, [providers, fetchBalance]);

  const handleDelete = useCallback(() => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  }, [deleteId, onDelete]);

  const toggleApiKeyVisibility = useCallback((id: string) => {
    setShowApiKey((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return "••••••••";
    return key.slice(0, 4) + "••••" + key.slice(-4);
  };

  const renderBalance = (providerId: string, isActive: boolean) => {
    if (!isActive) {
      return <span className="text-muted-foreground text-xs">Inactive</span>;
    }

    const state = balances[providerId];
    
    if (!state || state.loading) {
      return <Skeleton className="h-5 w-16" />;
    }

    if (state.error) {
      return (
        <div className="flex items-center gap-1 text-destructive">
          <AlertCircle className="h-3 w-3" />
          <span className="text-xs">Error</span>
        </div>
      );
    }

    const balance = parseFloat(state.balance || "0");
    const isLow = balance < 10;

    return (
      <div className={`flex items-center gap-1.5 font-mono text-sm ${isLow ? 'text-amber-600' : 'text-emerald-600'}`}>
        <Wallet className="h-3.5 w-3.5" />
        <span className="font-semibold">₹{balance.toFixed(2)}</span>
      </div>
    );
  };

  if (providers.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No providers configured. Add your first provider to get started.
      </div>
    );
  }

  return (
    <>
      {providers.length > 0 && (
        <div className="flex justify-end mb-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAllBalances}
            disabled={refreshingAll}
            className="touch-manipulation"
          >
            {refreshingAll ? (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
            )}
            Refresh Balances
          </Button>
        </div>
      )}

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {providers.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            balance={balances[provider.id]}
            showApiKey={showApiKey[provider.id] || false}
            onToggleApiKey={() => toggleApiKeyVisibility(provider.id)}
            onRefreshBalance={() => fetchBalance(provider.id)}
            onEdit={() => onEdit(provider)}
            onDelete={() => setDeleteId(provider.id)}
          />
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Provider</TableHead>
              <TableHead>API URL</TableHead>
              <TableHead className="hidden lg:table-cell">API Key</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {providers.map((provider) => (
              <TableRow key={provider.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{provider.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{provider.id}</p>
                  </div>
                </TableCell>
                <TableCell className="max-w-[180px] truncate text-sm text-muted-foreground">
                  {provider.api_url}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {showApiKey[provider.id]
                        ? provider.api_key
                        : maskApiKey(provider.api_key)}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => toggleApiKeyVisibility(provider.id)}
                    >
                      {showApiKey[provider.id] ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </TableCell>
                <TableCell>
                  {renderBalance(provider.id, provider.is_active)}
                </TableCell>
                <TableCell>
                  <Badge variant={provider.is_active ? "default" : "secondary"}>
                    {provider.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {provider.is_active && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => fetchBalance(provider.id)}
                        disabled={balances[provider.id]?.loading}
                      >
                        {balances[provider.id]?.loading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEdit(provider)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setDeleteId(provider.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Provider</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this provider? This action cannot
              be undone. Services linked to this provider will no longer work.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="touch-manipulation">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 touch-manipulation"
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
