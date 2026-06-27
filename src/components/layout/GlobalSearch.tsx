import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Package, Layers, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useOrders } from "@/hooks/useOrders";
import { getServiceDisplayId, useServices } from "@/hooks/useServices";
import { cn } from "@/lib/utils";

const GlobalSearch = () => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { data: orders = [] } = useOrders();
  const { data: services = [] } = useServices();

  // Filter results based on query
  const filteredOrders = query.length >= 2
    ? orders.filter(order => 
        order.link?.toLowerCase().includes(query.toLowerCase()) ||
        order.services?.name?.toLowerCase().includes(query.toLowerCase()) ||
        order.id.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  const filteredServices = query.length >= 2
    ? services.filter(service =>
        service.name.toLowerCase().includes(query.toLowerCase()) ||
        service.category.toLowerCase().includes(query.toLowerCase()) ||
        getServiceDisplayId(service).toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  const hasResults = filteredOrders.length > 0 || filteredServices.length > 0;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOrderClick = (orderId: string) => {
    navigate(`/orders?highlight=${orderId}`);
    setQuery("");
    setIsOpen(false);
  };

  const handleServiceClick = (serviceId: string) => {
    navigate(`/order?service=${serviceId}`);
    setQuery("");
    setIsOpen(false);
  };

  const clearSearch = () => {
    setQuery("");
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search orders, services..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.length >= 2);
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          className="w-48 xl:w-64 pl-9 pr-8 h-9 bg-secondary/50 border-border rounded-full text-sm"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && query.length >= 2 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50 min-w-[280px]">
          {!hasResults ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No results found for "{query}"
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {/* Orders Section */}
              {filteredOrders.length > 0 && (
                <div>
                  <div className="px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5" />
                    Orders ({filteredOrders.length})
                  </div>
                  {filteredOrders.map((order) => (
                    <button
                      key={order.id}
                      onClick={() => handleOrderClick(order.id)}
                      className="w-full px-3 py-2.5 text-left hover:bg-muted/50 transition-colors flex items-start gap-3"
                    >
                      <div className={cn(
                        "w-2 h-2 rounded-full mt-1.5 shrink-0",
                        order.status === "completed" && "bg-accent",
                        order.status === "processing" && "bg-primary",
                        order.status === "pending" && "bg-warning",
                        order.status === "failed" && "bg-destructive",
                        order.status === "cancelled" && "bg-muted-foreground"
                      )} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {order.services?.name || "Unknown Service"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {order.link} • {order.quantity.toLocaleString()} qty
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Services Section */}
              {filteredServices.length > 0 && (
                <div>
                  <div className="px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Services ({filteredServices.length})
                  </div>
                  {filteredServices.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => handleServiceClick(service.id)}
                      className="w-full px-3 py-2.5 text-left hover:bg-muted/50 transition-colors"
                    >
                      <p className="text-sm font-medium truncate">{getServiceDisplayId(service)} - {service.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {service.category} • ₹{service.price.toFixed(4)}/1K
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
