import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminService, useAdminServices } from "@/hooks/useAdminServices";
import { Provider } from "@/hooks/useProviders";
import { Loader2, Plus } from "lucide-react";

interface ServiceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: AdminService | null;
  providers: Provider[];
  onSubmit: (data: {
    name: string;
    category: string;
    description?: string;
    price: number;
    min_quantity: number;
    max_quantity: number;
    quality?: string;
    speed?: string;
    drip_feed_enabled?: boolean;
    is_active?: boolean;
    provider_id?: string;
    provider_service_id?: string;
    start_time?: string;
    refill?: string;
    cancel_allowed?: string;
    drop_type?: string;
    public_code?: number | null;
  }) => void;
  isLoading?: boolean;
}

const defaultCategories = [
  "Instagram Followers",
  "Instagram Likes",
  "Instagram Views",
  "TikTok Followers",
  "TikTok Likes",
  "TikTok Views",
  "YouTube Subscribers",
  "YouTube Views",
  "YouTube Likes",
  "Twitter Followers",
  "Twitter Likes",
  "Facebook Followers",
  "Facebook Likes",
  "Telegram Members",
  "Spotify Plays",
  "Other",
];

export function ServiceForm({
  open,
  onOpenChange,
  service,
  providers,
  onSubmit,
  isLoading,
}: ServiceFormProps) {
  const { data: allServices = [] } = useAdminServices();
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  
  // Merge default categories with existing categories from database
  const categories = useMemo(() => {
    const existingCategories = [...new Set(allServices.map(s => s.category).filter(Boolean))];
    const merged = [...new Set([...defaultCategories, ...existingCategories])];
    return merged.sort();
  }, [allServices]);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: 0,
    min_quantity: 100,
    max_quantity: 10000,
    quality: "standard",
    speed: "medium",
    drip_feed_enabled: false,
    is_active: true,
    provider_id: "",
    provider_service_id: "",
    start_time: "0-1 HR",
    refill: "No Refill",
    cancel_allowed: "No",
    drop_type: "Non-Drop",
    public_code: "" as string,
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        category: service.category,
        description: service.description || "",
        price: service.price,
        min_quantity: service.min_quantity,
        max_quantity: service.max_quantity,
        quality: service.quality || "standard",
        speed: service.speed || "medium",
        drip_feed_enabled: service.drip_feed_enabled ?? false,
        is_active: service.is_active ?? true,
        provider_id: service.provider_id || "",
        provider_service_id: service.provider_service_id || "",
        start_time: service.start_time || "0-1 HR",
        refill: service.refill || "No Refill",
        cancel_allowed: service.cancel_allowed || "No",
        drop_type: service.drop_type || "Non-Drop",
        public_code: service.public_code != null ? String(service.public_code) : "",
      });
    } else {
      setFormData({
        name: "",
        category: "",
        description: "",
        price: 0,
        min_quantity: 100,
        max_quantity: 10000,
        quality: "standard",
        speed: "medium",
        drip_feed_enabled: false,
        is_active: true,
        provider_id: "",
        provider_service_id: "",
        start_time: "0-1 HR",
        refill: "No Refill",
        cancel_allowed: "No",
        drop_type: "Non-Drop",
        public_code: "",
      });
    }
  }, [service, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pc = formData.public_code.trim();
    const pcNum = pc === "" ? null : parseInt(pc, 10);
    const { public_code: _ignore, ...rest } = formData;
    onSubmit({
      ...rest,
      provider_id: formData.provider_id || undefined,
      provider_service_id: formData.provider_service_id || undefined,
      start_time: formData.start_time || undefined,
      refill: formData.refill || undefined,
      cancel_allowed: formData.cancel_allowed || undefined,
      drop_type: formData.drop_type || undefined,
      public_code: pcNum != null && !Number.isNaN(pcNum) ? pcNum : null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {service ? "Edit Service" : "Add Service"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Service Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Instagram Followers - HQ"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              {showNewCategory ? (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter new category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (newCategoryName.trim()) {
                        setFormData({ ...formData, category: newCategoryName.trim() });
                        setShowNewCategory(false);
                        setNewCategoryName("");
                      }
                    }}
                  >
                    Add
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowNewCategory(false);
                      setNewCategoryName("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Select
                    value={formData.category}
                    onValueChange={(value) => {
                      if (value === "__new__") {
                        setShowNewCategory(true);
                      } else {
                        setFormData({ ...formData, category: value });
                      }
                    }}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__new__" className="text-primary font-medium">
                        <span className="flex items-center gap-1">
                          <Plus className="w-3 h-3" />
                          Add New Category
                        </span>
                      </SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="High quality followers with profile pictures..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price per 1000</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="min_quantity">Min Quantity</Label>
              <Input
                id="min_quantity"
                type="number"
                min="1"
                value={formData.min_quantity}
                onChange={(e) =>
                  setFormData({ ...formData, min_quantity: parseInt(e.target.value) || 1 })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_quantity">Max Quantity</Label>
              <Input
                id="max_quantity"
                type="number"
                min="1"
                value={formData.max_quantity}
                onChange={(e) =>
                  setFormData({ ...formData, max_quantity: parseInt(e.target.value) || 1 })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quality">Quality</Label>
              <Select
                value={formData.quality}
                onValueChange={(value) =>
                  setFormData({ ...formData, quality: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="speed">Speed</Label>
              <Select
                value={formData.speed}
                onValueChange={(value) =>
                  setFormData({ ...formData, speed: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="slow">Slow</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="fast">Fast</SelectItem>
                  <SelectItem value="instant">Instant</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Service Specifications Section */}
          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-3">Service Specifications</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time</Label>
                <Input
                  id="start_time"
                  value={formData.start_time}
                  onChange={(e) =>
                    setFormData({ ...formData, start_time: e.target.value })
                  }
                  placeholder="e.g., 0-1 HR, Instant"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="refill">Refill</Label>
                <Input
                  id="refill"
                  value={formData.refill}
                  onChange={(e) =>
                    setFormData({ ...formData, refill: e.target.value })
                  }
                  placeholder="e.g., 30 Days, Lifetime, No Refill"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cancel_allowed">Cancel</Label>
                <Select
                  value={formData.cancel_allowed}
                  onValueChange={(value) =>
                    setFormData({ ...formData, cancel_allowed: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="drop_type">Drop</Label>
                <Input
                  id="drop_type"
                  value={formData.drop_type}
                  onChange={(e) =>
                    setFormData({ ...formData, drop_type: e.target.value })
                  }
                  placeholder="e.g., Non-Drop, Low Drop"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-3">Provider Configuration</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="provider_id">Provider</Label>
                <Select
                  value={formData.provider_id || "none"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, provider_id: value === "none" ? "" : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No provider</SelectItem>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="provider_service_id">Provider Service ID</Label>
                <Input
                  id="provider_service_id"
                  value={formData.provider_service_id}
                  onChange={(e) =>
                    setFormData({ ...formData, provider_service_id: e.target.value })
                  }
                  placeholder="e.g., 1234"
                  disabled={!formData.provider_id}
                />
              </div>
            </div>

            <div className="space-y-2 mt-4">
              <Label htmlFor="public_code">
                Public API Service ID
                <span className="text-xs text-muted-foreground font-normal ml-2">
                  (the number resellers will use in their panel — leave blank to auto-assign)
                </span>
              </Label>
              <Input
                id="public_code"
                type="number"
                min="1"
                value={formData.public_code}
                onChange={(e) =>
                  setFormData({ ...formData, public_code: e.target.value })
                }
                placeholder="e.g., 13636"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_active: checked })
                  }
                />
                <Label htmlFor="is_active">Active</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="drip_feed_enabled"
                  checked={formData.drip_feed_enabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, drip_feed_enabled: checked })
                  }
                />
                <Label htmlFor="drip_feed_enabled">Drip Feed</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {service ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
