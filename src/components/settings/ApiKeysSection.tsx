import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Key, Plus, Copy, Check, Trash2, Activity, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useApiKeys, useCreateApiKey, useRevokeApiKey, useApiLogs } from '@/hooks/useApiKeys';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const API_BASE = `https://hpgexizalfevgeqnlgcb.functions.supabase.co/public-api`;

export default function ApiKeysSection() {
  const { data: keys = [], isLoading } = useApiKeys();
  const { data: logs = [] } = useApiLogs(30);
  const create = useCreateApiKey();
  const revoke = useRevokeApiKey();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCreate = async () => {
    const plain = await create.mutateAsync(name || 'Default');
    setNewKey(plain);
    setName('');
  };

  const copy = async (val: string, which: 'key' | 'url') => {
    await navigator.clipboard.writeText(val);
    if (which === 'key') {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1500);
    }
    toast.success('Copied');
  };

  return (
    <>
      <Card>
        <CardHeader className="px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Key className="w-4 h-4 sm:w-5 sm:h-5" />
                API Access
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-1">
                Generate API keys for resellers and external scripts.
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setNewKey(null);
                setOpen(true);
              }}
              className="h-9"
            >
              <Plus className="w-4 h-4 mr-1" /> New Key
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 space-y-4">
          {/* API endpoint */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">API Endpoint</Label>
            <div className="flex gap-2">
              <Input value={API_BASE} readOnly className="font-mono text-xs h-10" />
              <Button variant="outline" size="icon" className="h-10 w-10" onClick={() => copy(API_BASE, 'url')}>
                {copiedUrl ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Use this exact URL as the API URL in your reseller's panel.{' '}
              <Link to="/api-docs" className="underline">
                See full docs →
              </Link>
            </p>
          </div>

          {/* Keys list */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Your API Keys</Label>
            {isLoading ? (
              <p className="text-xs text-muted-foreground">Loading…</p>
            ) : keys.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed rounded-xl">
                <Key className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No API keys yet.</p>
                <p className="text-xs text-muted-foreground">Create one to let others place orders via API.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {keys.map((k) => (
                  <div
                    key={k.id}
                    className="flex flex-wrap items-center gap-3 p-3 border-2 rounded-xl bg-card"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm truncate">{k.name}</p>
                        <Badge variant={k.is_active ? 'default' : 'secondary'} className="text-[10px]">
                          {k.is_active ? 'Active' : 'Revoked'}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-muted-foreground mt-1">{k.key_prefix}…</p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {k.request_count} requests
                        {k.last_used_at && ` • Last used ${format(new Date(k.last_used_at), 'MMM d, HH:mm')}`}
                        {k.last_used_ip && ` • IP ${k.last_used_ip}`}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if (confirm(`Revoke key "${k.name}"? Any script using it will stop working immediately.`)) {
                          revoke.mutate(k.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent API activity */}
          {logs.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" /> Recent API Activity
              </Label>
              <div className="border-2 rounded-xl overflow-hidden">
                <div className="max-h-72 overflow-y-auto divide-y">
                  {logs.map((log) => {
                    const isErr = (log.status_code ?? 200) >= 400 || !!log.error_message;
                    return (
                      <div key={log.id} className="px-3 py-2 text-xs flex items-center gap-2 flex-wrap">
                        <Badge
                          variant={isErr ? 'destructive' : 'secondary'}
                          className="text-[10px] font-mono"
                        >
                          {log.action}
                        </Badge>
                        <span className="text-muted-foreground">{log.status_code}</span>
                        <span className="text-muted-foreground">{log.response_ms}ms</span>
                        {log.ip_address && (
                          <span className="text-muted-foreground font-mono text-[10px]">
                            {log.ip_address}
                          </span>
                        )}
                        {log.error_message && (
                          <span className="text-destructive flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {log.error_message}
                          </span>
                        )}
                        <span className="ml-auto text-muted-foreground">
                          {format(new Date(log.created_at), 'MMM d HH:mm:ss')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / show new key dialog */}
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setNewKey(null); }}>
        <DialogContent>
          {!newKey ? (
            <>
              <DialogHeader>
                <DialogTitle>Create new API key</DialogTitle>
                <DialogDescription>
                  Give it a label so you remember who is using it (e.g. "Reseller Raj").
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="keyname">Name</Label>
                <Input
                  id="keyname"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Reseller name or script label"
                  className="h-11"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={create.isPending}>
                  {create.isPending ? 'Generating…' : 'Generate Key'}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-success">API Key Created</DialogTitle>
                <DialogDescription>
                  Copy this now. For security, the full key will <strong>never be shown again</strong>.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input value={newKey} readOnly className="font-mono text-xs h-11" />
                  <Button variant="outline" size="icon" className="h-11 w-11" onClick={() => copy(newKey, 'key')}>
                    {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground flex items-start gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  Treat this like a password. Anyone with this key can place orders and spend your wallet balance.
                </p>
              </div>
              <DialogFooter>
                <Button onClick={() => { setOpen(false); setNewKey(null); }}>Done</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
