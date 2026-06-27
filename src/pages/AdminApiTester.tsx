import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ApiTesterSection from "@/components/settings/ApiTesterSection";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

type Row = {
  id: string;
  name: string;
  public_code: number | null;
  is_active: boolean;
  category: string | null;
};

const AdminApiTester = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("services")
        .select("id, name, public_code, is_active, category")
        .order("public_code", { ascending: true, nullsFirst: false });
      setRows((data as Row[]) || []);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(s) ||
        String(r.public_code ?? "").includes(s) ||
        (r.category ?? "").toLowerCase().includes(s)
    );
  }, [rows, q]);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            API Tester
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Admin-only: test API key and lookup which API service ID maps to which service.
          </p>
        </div>

        <ApiTesterSection />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Service ID Mapping</CardTitle>
            <p className="text-sm text-muted-foreground">
              The API ID (public_code) that resellers use → internal service name.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by API ID, name, or category…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="border rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase">
                <div className="col-span-2">API ID</div>
                <div className="col-span-7">Service</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-1 text-right">Status</div>
              </div>
              <div className="max-h-[500px] overflow-y-auto divide-y">
                {loading ? (
                  <div className="px-4 py-6 text-sm text-muted-foreground">Loading…</div>
                ) : filtered.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-muted-foreground">No services found.</div>
                ) : (
                  filtered.map((r) => (
                    <div
                      key={r.id}
                      className="grid grid-cols-12 gap-2 px-4 py-2 text-sm items-center"
                    >
                      <div className="col-span-2 font-mono font-semibold text-primary">
                        {r.public_code ?? "—"}
                      </div>
                      <div className="col-span-7 truncate">{r.name}</div>
                      <div className="col-span-2 truncate text-muted-foreground text-xs">
                        {r.category ?? "—"}
                      </div>
                      <div className="col-span-1 text-right">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            r.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {r.is_active ? "ON" : "OFF"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Edit API IDs from Admin → Services.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminApiTester;
