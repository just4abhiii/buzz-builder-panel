import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  useSiteContent, 
  useUpdateSiteContent, 
  useAddSiteContent,
  useDeleteSiteContent,
  SiteContent 
} from "@/hooks/useSiteContent";
import { toast } from "sonner";
import { 
  Save, 
  Plus, 
  Trash2, 
  FileText, 
  Zap, 
  Star, 
  Home, 
  Settings,
  Loader2,
  Search,
  RefreshCw
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const categoryConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  order_page: { label: "Order Page", icon: <FileText className="w-4 h-4" />, color: "bg-primary/10 text-primary" },
  service_specs: { label: "Service Specs", icon: <Settings className="w-4 h-4" />, color: "bg-purple/10 text-purple" },
  speed_values: { label: "Speed Values", icon: <Zap className="w-4 h-4" />, color: "bg-success/10 text-success" },
  quality_values: { label: "Quality Values", icon: <Star className="w-4 h-4" />, color: "bg-warning/10 text-warning" },
  landing_page: { label: "Landing Page", icon: <Home className="w-4 h-4" />, color: "bg-pink/10 text-pink" },
  common: { label: "Common", icon: <Settings className="w-4 h-4" />, color: "bg-muted text-muted-foreground" },
};

const AdminContent = () => {
  const { data: content, isLoading, refetch } = useSiteContent();
  const updateContent = useUpdateSiteContent();
  const addContent = useAddSiteContent();
  const deleteContent = useDeleteSiteContent();
  
  const [editingValues, setEditingValues] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newContent, setNewContent] = useState({
    key: "",
    value: "",
    label: "",
    category: "common",
    description: "",
  });

  const handleValueChange = (key: string, value: string) => {
    setEditingValues(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async (item: SiteContent) => {
    const newValue = editingValues[item.key];
    if (newValue === undefined || newValue === item.value) return;
    
    try {
      await updateContent.mutateAsync({ key: item.key, value: newValue });
      toast.success(`${item.label} updated successfully`);
      setEditingValues(prev => {
        const updated = { ...prev };
        delete updated[item.key];
        return updated;
      });
    } catch (error) {
      toast.error("Failed to update content");
    }
  };

  const handleAdd = async () => {
    if (!newContent.key || !newContent.value || !newContent.label) {
      toast.error("Please fill all required fields");
      return;
    }
    
    try {
      await addContent.mutateAsync(newContent);
      toast.success("Content added successfully");
      setIsAddDialogOpen(false);
      setNewContent({ key: "", value: "", label: "", category: "common", description: "" });
    } catch (error: any) {
      toast.error(error.message || "Failed to add content");
    }
  };

  const handleDelete = async (key: string) => {
    if (!confirm("Are you sure you want to delete this content?")) return;
    
    try {
      await deleteContent.mutateAsync(key);
      toast.success("Content deleted successfully");
    } catch (error) {
      toast.error("Failed to delete content");
    }
  };

  const categories = Object.keys(categoryConfig);
  
  const filteredContent = content?.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getContentByCategory = (category: string) => 
    filteredContent?.filter(item => item.category === category) || [];

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Content Management</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Edit all site content, labels, and text from here
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Content
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Content</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>Key (unique identifier)</Label>
                    <Input
                      value={newContent.key}
                      onChange={(e) => setNewContent(prev => ({ ...prev, key: e.target.value }))}
                      placeholder="e.g., landing_cta_button"
                    />
                  </div>
                  <div>
                    <Label>Label (display name)</Label>
                    <Input
                      value={newContent.label}
                      onChange={(e) => setNewContent(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="e.g., CTA Button Text"
                    />
                  </div>
                  <div>
                    <Label>Value</Label>
                    <Textarea
                      value={newContent.value}
                      onChange={(e) => setNewContent(prev => ({ ...prev, value: e.target.value }))}
                      placeholder="Enter the content value"
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select
                      value={newContent.category}
                      onValueChange={(value) => setNewContent(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>
                            {categoryConfig[cat].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Description (optional)</Label>
                    <Input
                      value={newContent.description}
                      onChange={(e) => setNewContent(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief description"
                    />
                  </div>
                  <Button onClick={handleAdd} className="w-full" disabled={addContent.isPending}>
                    {addContent.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Content"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search content..."
            className="pl-10"
          />
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="order_page" className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
            {categories.map(cat => (
              <TabsTrigger 
                key={cat} 
                value={cat}
                className="gap-2 text-xs sm:text-sm"
              >
                {categoryConfig[cat].icon}
                <span className="hidden sm:inline">{categoryConfig[cat].label}</span>
                <Badge variant="secondary" className="ml-1 text-[10px]">
                  {getContentByCategory(cat).length}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map(category => (
            <TabsContent key={category} value={category} className="space-y-3">
              {getContentByCategory(category).length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No content found in this category
                  </CardContent>
                </Card>
              ) : (
                getContentByCategory(category).map(item => (
                  <Card key={item.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        {/* Info */}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-foreground">{item.label}</span>
                            <Badge variant="outline" className="text-[10px] font-mono">
                              {item.key}
                            </Badge>
                          </div>
                          {item.description && (
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          )}
                          
                          {/* Edit Field */}
                          <div className="pt-2">
                            {item.value.length > 50 ? (
                              <Textarea
                                value={editingValues[item.key] ?? item.value}
                                onChange={(e) => handleValueChange(item.key, e.target.value)}
                                className="min-h-[80px] text-sm"
                              />
                            ) : (
                              <Input
                                value={editingValues[item.key] ?? item.value}
                                onChange={(e) => handleValueChange(item.key, e.target.value)}
                                className="text-sm"
                              />
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex sm:flex-col gap-2 shrink-0">
                          <Button
                            size="sm"
                            onClick={() => handleSave(item)}
                            disabled={
                              updateContent.isPending || 
                              editingValues[item.key] === undefined ||
                              editingValues[item.key] === item.value
                            }
                            className="gap-1.5"
                          >
                            {updateContent.isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(item.key)}
                            disabled={deleteContent.isPending}
                            className="gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default AdminContent;
