import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { AdminService } from "@/hooks/useAdminServices";
import { Edit, Trash2, Loader2, Search, ChevronLeft, ChevronRight, Droplets } from "lucide-react";

const ITEMS_PER_PAGE = 50;

interface ServiceListProps {
  services: AdminService[];
  onEdit: (service: AdminService) => void;
  onDelete: (id: string) => void;
  onBulkDelete?: (ids: string[]) => void;
  isDeleting?: boolean;
  isBulkDeleting?: boolean;
}

// Mobile card component
const ServiceCard = memo(({ 
  service, 
  isSelected, 
  onToggleSelect, 
  onEdit, 
  onDelete 
}: {
  service: AdminService;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onEdit: (service: AdminService) => void;
  onDelete: (id: string) => void;
}) => (
  <Card className={`touch-manipulation transition-colors ${isSelected ? 'ring-2 ring-primary bg-primary/5' : ''}`}>
    <CardContent className="p-4">
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelect(service.id)}
          className="mt-1 touch-manipulation"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-sm line-clamp-2">{service.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{service.category}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-mono font-semibold text-sm">₹{service.price.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">/1k</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
            <span>{service.min_quantity.toLocaleString()} - {service.max_quantity.toLocaleString()}</span>
            {service.provider_id && (
              <>
                <span>•</span>
                <span className="truncate max-w-[100px]">{service.provider_id}</span>
              </>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Badge variant={service.is_active ? "default" : "secondary"} className="text-xs">
                {service.is_active ? "Active" : "Inactive"}
              </Badge>
              {service.drip_feed_enabled && (
                <Badge variant="outline" className="text-xs gap-0.5">
                  <Droplets className="h-2.5 w-2.5" />
                  Drip
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 touch-manipulation"
                onClick={() => onEdit(service)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 touch-manipulation"
                onClick={() => onDelete(service.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
));
ServiceCard.displayName = "ServiceCard";

// Desktop row component
const ServiceRow = memo(({ 
  service, 
  isSelected, 
  onToggleSelect, 
  onEdit, 
  onDelete 
}: {
  service: AdminService;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onEdit: (service: AdminService) => void;
  onDelete: (id: string) => void;
}) => (
  <TableRow className={isSelected ? "bg-primary/5" : ""}>
    <TableCell>
      <Checkbox
        checked={isSelected}
        onCheckedChange={() => onToggleSelect(service.id)}
        aria-label={`Select ${service.name}`}
      />
    </TableCell>
    <TableCell className="font-medium max-w-[200px] truncate">
      {service.name}
    </TableCell>
    <TableCell>
      <Badge variant="outline">{service.category}</Badge>
    </TableCell>
    <TableCell className="font-mono text-xs">
      {service.public_code ?? <span className="text-muted-foreground">—</span>}
    </TableCell>
    <TableCell className="font-mono">₹{service.price.toFixed(2)}</TableCell>
    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
      {service.min_quantity.toLocaleString()} - {service.max_quantity.toLocaleString()}
    </TableCell>
    <TableCell className="hidden xl:table-cell">
      {service.provider_id ? (
        <div className="text-sm">
          <span className="font-medium">{service.provider_id}</span>
          {service.provider_service_id && (
            <span className="text-muted-foreground"> #{service.provider_service_id}</span>
          )}
        </div>
      ) : (
        <span className="text-muted-foreground text-sm">Not linked</span>
      )}
    </TableCell>
    <TableCell>
      <div className="flex gap-1">
        <Badge variant={service.is_active ? "default" : "secondary"}>
          {service.is_active ? "Active" : "Inactive"}
        </Badge>
        {service.drip_feed_enabled && <Badge variant="outline">Drip</Badge>}
      </div>
    </TableCell>
    <TableCell className="text-right">
      <div className="flex items-center justify-end gap-2">
        <Button variant="ghost" size="icon" onClick={() => onEdit(service)}>
          <Edit className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(service.id)}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </TableCell>
  </TableRow>
));
ServiceRow.displayName = "ServiceRow";

export function ServiceList({
  services,
  onEdit,
  onDelete,
  onBulkDelete,
  isDeleting,
  isBulkDeleting,
}: ServiceListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);

  // Derive unique categories and providers
  const categories = useMemo(
    () => [...new Set(services
      .map((s) => s.category)
      .filter((c): c is string => !!c && c.trim() !== ""))].sort(),
    [services]
  );
  const providers = useMemo(
    () => [...new Set(services.map((s) => s.provider_id).filter((p): p is string => !!p && p.trim() !== ""))],
    [services]
  );

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const q = search.trim().replace(/^#/, "").toLowerCase();
      const matchesSearch =
        q === "" ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        String(s.provider_service_id ?? "").toLowerCase().includes(q) ||
        String(s.provider_id ?? "").toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "all" || s.category === categoryFilter;
      const matchesProvider =
        providerFilter === "all" ||
        (providerFilter === "none" ? !s.provider_id : s.provider_id === providerFilter);
      return matchesSearch && matchesCategory && matchesProvider;
    });
  }, [services, search, categoryFilter, providerFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, providerFilter]);

  const handleDelete = useCallback(() => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  }, [deleteId, onDelete]);

  const handleBulkDelete = useCallback(() => {
    if (onBulkDelete && selectedIds.size > 0) {
      onBulkDelete(Array.from(selectedIds));
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
    }
  }, [onBulkDelete, selectedIds]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === filteredServices.length && filteredServices.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredServices.map((s) => s.id)));
    }
  }, [selectedIds.size, filteredServices]);

  const allSelected = filteredServices.length > 0 && selectedIds.size === filteredServices.length;

  const handleSetDeleteId = useCallback((id: string) => {
    setDeleteId(id);
  }, []);

  return (
    <>
      {/* Filters */}
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-44 flex-shrink-0">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={providerFilter} onValueChange={setProviderFilter}>
            <SelectTrigger className="w-full sm:w-44 flex-shrink-0">
              <SelectValue placeholder="All Providers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Providers</SelectItem>
              <SelectItem value="none">Not Linked</SelectItem>
              {providers.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Quick Delete Actions */}
        <div className="flex gap-2">
          {providerFilter !== "all" && providerFilter !== "none" && filteredServices.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive border-destructive/50 hover:bg-destructive/10 touch-manipulation"
              onClick={() => {
                setSelectedIds(new Set(filteredServices.map(s => s.id)));
                setBulkDeleteOpen(true);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All from "{providerFilter}" ({filteredServices.length})
            </Button>
          )}
          {categoryFilter !== "all" && filteredServices.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive border-destructive/50 hover:bg-destructive/10 touch-manipulation"
              onClick={() => {
                setSelectedIds(new Set(filteredServices.map(s => s.id)));
                setBulkDeleteOpen(true);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All "{categoryFilter}" ({filteredServices.length})
            </Button>
          )}
        </div>
      </div>

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 p-3 bg-muted/50 rounded-lg border">
          <span className="text-sm font-medium">
            {selectedIds.size} selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setBulkDeleteOpen(true)}
            disabled={isBulkDeleting}
            className="touch-manipulation"
          >
            {isBulkDeleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Delete Selected
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setSelectedIds(new Set())}
            className="touch-manipulation"
          >
            Clear
          </Button>
        </div>
      )}

      {/* Pagination Info */}
      {filteredServices.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={allSelected}
              onCheckedChange={toggleSelectAll}
              aria-label="Select all"
              className="touch-manipulation"
            />
            <span className="text-xs sm:text-sm">
              {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredServices.length)} of {filteredServices.length}
            </span>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 touch-manipulation"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs px-2">{currentPage}/{totalPages}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 touch-manipulation"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {paginatedServices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {search || categoryFilter !== "all" || providerFilter !== "all"
              ? "No services match your filters."
              : "No services configured. Add your first service to get started."}
          </div>
        ) : (
          paginatedServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isSelected={selectedIds.has(service.id)}
              onToggleSelect={toggleSelect}
              onEdit={onEdit}
              onDelete={handleSetDeleteId}
            />
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>API ID</TableHead>
              <TableHead>Price/1k</TableHead>
              <TableHead className="hidden lg:table-cell">Min/Max</TableHead>
              <TableHead className="hidden xl:table-cell">Provider</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedServices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  {search || categoryFilter !== "all" || providerFilter !== "all"
                    ? "No services match your filters."
                    : "No services configured. Add your first service to get started."}
                </TableCell>
              </TableRow>
            ) : (
              paginatedServices.map((service) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  isSelected={selectedIds.has(service.id)}
                  onToggleSelect={toggleSelect}
                  onEdit={onEdit}
                  onDelete={handleSetDeleteId}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Single delete dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this service? This action cannot be undone.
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

      {/* Bulk delete dialog */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} Services</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} service{selectedIds.size > 1 ? "s" : ""}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="touch-manipulation">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 touch-manipulation"
              disabled={isBulkDeleting}
            >
              {isBulkDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete {selectedIds.size}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
