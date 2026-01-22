import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Edit, Trash2, Loader2, Search, ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 50;

interface ServiceListProps {
  services: AdminService[];
  onEdit: (service: AdminService) => void;
  onDelete: (id: string) => void;
  onBulkDelete?: (ids: string[]) => void;
  isDeleting?: boolean;
  isBulkDeleting?: boolean;
}

// Memoized row component for better performance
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
    <TableCell className="font-mono">${service.price.toFixed(2)}</TableCell>
    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
      {service.min_quantity.toLocaleString()} - {service.max_quantity.toLocaleString()}
    </TableCell>
    <TableCell className="hidden lg:table-cell">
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
    () =>
      [...new Set(services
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
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase());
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
      <div className="mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44">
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
          <SelectTrigger className="w-full sm:w-44">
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

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <div className="mb-4 flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
          <span className="text-sm font-medium">
            {selectedIds.size} service{selectedIds.size > 1 ? "s" : ""} selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setBulkDeleteOpen(true)}
            disabled={isBulkDeleting}
          >
            {isBulkDeleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Delete Selected
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
            Clear
          </Button>
        </div>
      )}

      {/* Pagination Info */}
      {filteredServices.length > 0 && (
        <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredServices.length)} of {filteredServices.length} services
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs">Page {currentPage} of {totalPages}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="rounded-md border">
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
              <TableHead>Price/1k</TableHead>
              <TableHead className="hidden md:table-cell">Min/Max</TableHead>
              <TableHead className="hidden lg:table-cell">Provider</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedServices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this service? This action cannot be undone.
              Existing orders for this service will remain but new orders cannot be placed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} Services</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} service
              {selectedIds.size > 1 ? "s" : ""}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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
