import { cn } from "@/lib/utils";

export type ServiceSearchItem = {
  id: string;
  provider_service_id?: string | null;
  public_code?: number | null;
  name?: string | null;
  category?: string | null;
  price?: number | null;
};

const getDisplayId = (service: ServiceSearchItem) =>
  String(service.public_code ?? service.provider_service_id ?? "—").replace(/^#/, "");

export default function ServiceSearchAutocomplete({
  open,
  loading,
  results,
  onPick,
}: {
  open: boolean;
  loading: boolean;
  results: ServiceSearchItem[];
  onPick: (service: ServiceSearchItem) => void;
}) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "absolute left-0 right-0 top-full mt-2",
        "rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg",
        "z-50 overflow-hidden",
      )}
      role="listbox"
      aria-label="Service search results"
    >
      {loading ? (
        <div className="px-4 py-3 text-sm text-muted-foreground">Loading…</div>
      ) : results.length === 0 ? (
        <div className="px-4 py-3 text-sm text-muted-foreground">No services found</div>
      ) : (
        <div className="max-h-[45vh] overflow-auto">
          {results.map((s) => (
            <button
              key={s.id}
              type="button"
              className={cn(
                "w-full text-left px-4 py-3 text-sm",
                "hover:bg-primary/10 focus:bg-primary/10 focus:outline-none",
              )}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(s)}
            >
              <div className="whitespace-normal leading-snug">
                <span className="font-bold text-primary">{getDisplayId(s)}</span>
                <span className="text-muted-foreground mx-1">-</span>
                <span className="break-words">{s.name ?? ""}</span>
              </div>
              <div className="mt-1 text-xs text-muted-foreground break-words">{s.category ?? ""}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
