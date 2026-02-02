import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Play, RefreshCw, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface DripRunStats {
  pending: number;
  started: number;
  completed: number;
  failed: number;
}

export const DripRunExecutor = () => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [stats, setStats] = useState<DripRunStats>({ pending: 0, started: 0, completed: 0, failed: 0 });
  const [lastExecution, setLastExecution] = useState<string | null>(null);
  const [autoExecute, setAutoExecute] = useState(false);

  const fetchStats = async () => {
    const { data, error } = await supabase
      .from("drip_run_logs")
      .select("status");

    if (!error && data) {
      const counts = data.reduce((acc, run) => {
        acc[run.status as keyof DripRunStats] = (acc[run.status as keyof DripRunStats] || 0) + 1;
        return acc;
      }, { pending: 0, started: 0, completed: 0, failed: 0 } as DripRunStats);
      setStats(counts);
    }
  };

  const executeDripRuns = async () => {
    setIsExecuting(true);
    try {
      const { data, error } = await supabase.functions.invoke("execute-drip-run", {
        body: {},
      });

      if (error) {
        console.error("Error executing drip runs:", error);
        toast.error("Failed to execute drip runs");
        return;
      }

      console.log("Drip run execution result:", data);
      setLastExecution(new Date().toLocaleTimeString());
      
      if (data?.processed > 0) {
        toast.success(`Successfully processed ${data.processed} drip runs`);
      } else if (data?.message) {
        toast.info(data.message);
      }
      
      // Refresh stats after execution
      await fetchStats();
    } catch (err) {
      console.error("Error:", err);
      toast.error("Failed to execute drip runs");
    } finally {
      setIsExecuting(false);
    }
  };

  // Auto-execute every 5 minutes if enabled
  useEffect(() => {
    if (!autoExecute) return;

    const interval = setInterval(() => {
      executeDripRuns();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [autoExecute]);

  // Fetch stats on mount and every 30 seconds
  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Drip-Feed Scheduler
        </CardTitle>
        <CardDescription>
          Manage and execute pending drip-feed runs for all providers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <Clock className="h-4 w-4 text-yellow-500" />
            <div>
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="font-semibold">{stats.pending}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <Loader2 className="h-4 w-4 text-blue-500" />
            <div>
              <p className="text-xs text-muted-foreground">Started</p>
              <p className="font-semibold">{stats.started}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="font-semibold">{stats.completed}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <XCircle className="h-4 w-4 text-red-500" />
            <div>
              <p className="text-xs text-muted-foreground">Failed</p>
              <p className="font-semibold">{stats.failed}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            onClick={executeDripRuns} 
            disabled={isExecuting}
            className="gap-2"
          >
            {isExecuting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Execute Pending Runs
          </Button>
          
          <Button 
            variant={autoExecute ? "destructive" : "outline"}
            onClick={() => {
              setAutoExecute(!autoExecute);
              toast.info(autoExecute ? "Auto-execute disabled" : "Auto-execute enabled (every 5 min)");
            }}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${autoExecute ? 'animate-spin' : ''}`} />
            {autoExecute ? "Stop Auto" : "Auto (5 min)"}
          </Button>
        </div>

        {/* Last execution info */}
        {lastExecution && (
          <p className="text-xs text-muted-foreground">
            Last execution: {lastExecution}
          </p>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
          <p className="font-medium mb-1">How it works:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Drip-feed orders are split into multiple runs based on interval settings</li>
            <li>First run is sent immediately when order is placed</li>
            <li>Remaining runs are marked as "pending" and executed at scheduled intervals</li>
            <li>Works with any provider - we handle the scheduling on our side</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
