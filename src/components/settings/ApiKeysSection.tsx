import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Code2, Copy, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useApiKeys, useRegenerateApiKey } from '@/hooks/useApiKeys';

export default function ApiKeysSection() {
  const { data: keys = [], isLoading } = useApiKeys();
  const regenerate = useRegenerateApiKey();

  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const latestKey = keys.find((k) => k.is_active) || keys[0];

  const maskedKey = latestKey
    ? `${latestKey.key_prefix.slice(0, 6)}******************************${latestKey.key_prefix.slice(-4)}`
    : '';

  const handleGenerate = async () => {
    const plain = await regenerate.mutateAsync();
    setNewKey(plain);
  };

  const copy = async (val: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(true);
    toast.success('API key copied');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <Card className="overflow-hidden">
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-purple-600 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">API key</h2>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">API key</Label>
            {isLoading ? (
              <div className="h-12 rounded-xl bg-muted animate-pulse" />
            ) : (
              <Input
                value={maskedKey}
                readOnly
                className="h-12 rounded-xl font-mono text-sm bg-muted border-2 border-border"
              />
            )}
          </div>

          <Button
            onClick={handleGenerate}
            disabled={regenerate.isPending || isLoading}
            className="h-12 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 hover:opacity-90 text-white font-medium transition-opacity"
          >
            {regenerate.isPending ? 'Generating…' : 'Generate New'}
          </Button>
        </CardContent>
      </Card>

      {/* Show newly generated key */}
      <Dialog open={!!newKey} onOpenChange={(o) => { if (!o) setNewKey(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-emerald-600">New API Key Generated</DialogTitle>
            <DialogDescription>
              Copy this key now. For security, it will <strong>never be shown again</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input value={newKey || ''} readOnly className="font-mono text-xs h-11" />
              <Button variant="outline" size="icon" className="h-11 w-11" onClick={() => newKey && copy(newKey)}>
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              Treat this like a password. Anyone with this key can place orders and spend your wallet balance.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={() => setNewKey(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
