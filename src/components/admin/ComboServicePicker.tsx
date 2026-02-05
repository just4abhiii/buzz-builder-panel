 import { useState, useMemo } from "react";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { Badge } from "@/components/ui/badge";
 import { ScrollArea } from "@/components/ui/scroll-area";
 import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
 import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from "@/components/ui/select";
 import { Search, Database, Download, Loader2, Check } from "lucide-react";
 import { ProviderServiceItem } from "@/hooks/useImportServices";
 
 interface Service {
   id: string;
   name: string;
   provider_service_id: string | null;
   price: number;
   min_quantity: number;
   max_quantity: number;
 }
 
 export interface PendingImport {
   provider_service_id: string;
   name: string;
   category: string;
   price: number;
   min_quantity: number;
   max_quantity: number;
   drip_feed_enabled: boolean;
   markup_percent: number;
   speed: "slow" | "medium" | "fast" | "instant";
   quality: "standard" | "premium" | "ultra";
   description?: string;
 }
 
 interface ComboServicePickerProps {
   providerId: string;
   selectedServiceId: string;
   pendingImport?: PendingImport;
   onServiceSelect: (serviceId: string) => void;
   onPendingImportChange: (pending: PendingImport | undefined) => void;
   importedServices: Service[];
   providerServices: ProviderServiceItem[];
   isLoadingProvider: boolean;
 }
 
 export const ComboServicePicker = ({
   providerId,
   selectedServiceId,
   pendingImport,
   onServiceSelect,
   onPendingImportChange,
   importedServices,
   providerServices,
   isLoadingProvider,
 }: ComboServicePickerProps) => {
   const [tab, setTab] = useState<"imported" | "provider">(
     pendingImport ? "provider" : "imported"
   );
   const [search, setSearch] = useState("");
   const [categoryFilter, setCategoryFilter] = useState("all");
 
   // Get unique categories from provider services
   const categories = useMemo(() => {
     const cats = new Set<string>();
     providerServices.forEach((s) => cats.add(s.category));
     return Array.from(cats).sort();
   }, [providerServices]);
 
   // Filter provider services
   const filteredProviderServices = useMemo(() => {
     const searchLower = search.toLowerCase().replace(/^#/, "");
     return providerServices.filter((s) => {
       const matchesSearch =
         !search ||
         s.name.toLowerCase().includes(searchLower) ||
         String(s.provider_service_id).includes(searchLower);
       const matchesCategory =
         categoryFilter === "all" || s.category === categoryFilter;
       return matchesSearch && matchesCategory;
     });
   }, [providerServices, search, categoryFilter]);
 
   // Filter imported services
   const filteredImportedServices = useMemo(() => {
     const searchLower = search.toLowerCase().replace(/^#/, "");
     return importedServices.filter((s) => {
       return (
         !search ||
         s.name.toLowerCase().includes(searchLower) ||
         String(s.provider_service_id || "").includes(searchLower)
       );
     });
   }, [importedServices, search]);
 
   // Check if a provider service is already imported
   const isAlreadyImported = (providerServiceId: string) => {
     return importedServices.some(
       (s) => s.provider_service_id === providerServiceId
     );
   };
 
   // Get the imported service for a provider service ID
   const getImportedService = (providerServiceId: string) => {
     return importedServices.find(
       (s) => s.provider_service_id === providerServiceId
     );
   };
 
   // Handle selecting a provider service
   const handleProviderServiceSelect = (service: ProviderServiceItem) => {
     // Check if already imported
     const existing = getImportedService(service.provider_service_id);
     if (existing) {
       // Use existing service
       onServiceSelect(existing.id);
       onPendingImportChange(undefined);
       return;
     }
 
     // Set as pending import
     onServiceSelect("");
     onPendingImportChange({
       provider_service_id: service.provider_service_id,
       name: service.name,
       category: service.category,
       price: service.rate,
       min_quantity: service.min_quantity,
       max_quantity: service.max_quantity,
       drip_feed_enabled: service.drip_feed_enabled,
       markup_percent: 20,
       speed: "medium",
       quality: "standard",
     });
   };
 
   // Handle selecting an imported service
   const handleImportedServiceSelect = (serviceId: string) => {
     onServiceSelect(serviceId);
     onPendingImportChange(undefined);
   };
 
   // Update pending import field
   const updatePending = (updates: Partial<PendingImport>) => {
     if (pendingImport) {
       onPendingImportChange({ ...pendingImport, ...updates });
     }
   };
 
   // Calculate final price with markup
   const getFinalPrice = (basePrice: number, markupPercent: number) => {
     return basePrice * (1 + markupPercent / 100);
   };
 
   return (
     <div className="space-y-3">
       <Tabs value={tab} onValueChange={(v) => setTab(v as "imported" | "provider")}>
         <TabsList className="grid w-full grid-cols-2 h-8">
           <TabsTrigger value="imported" className="text-xs gap-1">
             <Database className="h-3 w-3" />
             Imported ({importedServices.length})
           </TabsTrigger>
           <TabsTrigger value="provider" className="text-xs gap-1">
             <Download className="h-3 w-3" />
             Import New
           </TabsTrigger>
         </TabsList>
 
         <TabsContent value="imported" className="mt-2 space-y-2">
           {/* Search */}
           <div className="relative">
             <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
             <Input
               placeholder="Search imported services..."
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="h-8 pl-7 text-xs"
             />
           </div>
 
           {/* Imported Services List */}
           <ScrollArea className="h-[140px] border rounded-md">
             <div className="p-1 space-y-0.5">
               {filteredImportedServices.length === 0 ? (
                 <p className="text-xs text-muted-foreground text-center py-4">
                   No imported services found
                 </p>
               ) : (
                 filteredImportedServices.slice(0, 50).map((service) => (
                   <button
                     key={service.id}
                     type="button"
                     onClick={() => handleImportedServiceSelect(service.id)}
                     className={`w-full text-left px-2 py-1.5 rounded text-xs hover:bg-muted transition-colors flex items-center justify-between ${
                       selectedServiceId === service.id && !pendingImport
                         ? "bg-primary/10 ring-1 ring-primary"
                         : ""
                     }`}
                   >
                     <span className="truncate flex-1">
                       <span className="font-mono text-muted-foreground">
                         {service.provider_service_id}
                       </span>
                       {" - "}
                       {service.name.substring(0, 35)}
                     </span>
                     <span className="text-muted-foreground ml-2">
                       ${service.price.toFixed(2)}/1K
                     </span>
                   </button>
                 ))
               )}
             </div>
           </ScrollArea>
         </TabsContent>
 
         <TabsContent value="provider" className="mt-2 space-y-2">
           {isLoadingProvider ? (
             <div className="flex items-center justify-center py-8">
               <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
               <span className="text-xs text-muted-foreground ml-2">
                 Loading provider services...
               </span>
             </div>
           ) : providerServices.length === 0 ? (
             <p className="text-xs text-muted-foreground text-center py-8">
               No services from provider. Select a provider first.
             </p>
           ) : (
             <>
               {/* Search & Category Filter */}
               <div className="flex gap-2">
                 <div className="relative flex-1">
                   <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                   <Input
                     placeholder="Search by ID or name..."
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     className="h-8 pl-7 text-xs"
                   />
                 </div>
                 <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                   <SelectTrigger className="h-8 w-[140px] text-xs">
                     <SelectValue placeholder="Category" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="all">All Categories</SelectItem>
                     {categories.slice(0, 30).map((cat) => (
                       <SelectItem key={cat} value={cat}>
                         {cat.substring(0, 25)}
                       </SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>
 
               {/* Provider Services List */}
               <ScrollArea className="h-[120px] border rounded-md">
                 <div className="p-1 space-y-0.5">
                   {filteredProviderServices.length === 0 ? (
                     <p className="text-xs text-muted-foreground text-center py-4">
                       No services match your search
                     </p>
                   ) : (
                     filteredProviderServices.slice(0, 50).map((service) => {
                       const imported = isAlreadyImported(service.provider_service_id);
                       const isSelected =
                         pendingImport?.provider_service_id === service.provider_service_id;
                       return (
                         <button
                           key={service.provider_service_id}
                           type="button"
                           onClick={() => handleProviderServiceSelect(service)}
                           className={`w-full text-left px-2 py-1.5 rounded text-xs hover:bg-muted transition-colors ${
                             isSelected ? "bg-primary/10 ring-1 ring-primary" : ""
                           }`}
                         >
                           <div className="flex items-center justify-between">
                             <span className="truncate flex-1">
                               <span className="font-mono text-muted-foreground">
                                 {service.provider_service_id}
                               </span>
                               {" - "}
                               {service.name.substring(0, 30)}
                             </span>
                             <div className="flex items-center gap-1 ml-2">
                               {imported && (
                                 <Badge variant="outline" className="text-[10px] px-1 h-4">
                                   <Check className="h-2.5 w-2.5 mr-0.5" />
                                   Imported
                                 </Badge>
                               )}
                               <span className="text-muted-foreground">
                                 ${service.rate.toFixed(2)}/1K
                               </span>
                             </div>
                           </div>
                           <div className="flex gap-2 mt-0.5 text-[10px] text-muted-foreground">
                             <span>Min: {service.min_quantity}</span>
                             <span>Max: {service.max_quantity}</span>
                             {service.drip_feed_enabled && (
                               <Badge variant="secondary" className="text-[9px] px-1 h-3">
                                 Drip
                               </Badge>
                             )}
                           </div>
                         </button>
                       );
                     })
                   )}
                 </div>
               </ScrollArea>
 
               {/* Pending Import Customization */}
               {pendingImport && (
                 <div className="border rounded-md p-2 bg-muted/30 space-y-2">
                   <div className="flex items-center gap-2">
                     <Badge variant="secondary" className="text-[10px]">
                       New Import
                     </Badge>
                     <span className="text-xs font-medium truncate">
                       {pendingImport.provider_service_id}
                     </span>
                   </div>
 
                   {/* Custom Name */}
                   <div className="space-y-1">
                     <Label className="text-[10px] text-muted-foreground">
                       Custom Name
                     </Label>
                     <Input
                       value={pendingImport.name}
                       onChange={(e) => updatePending({ name: e.target.value })}
                       className="h-7 text-xs"
                     />
                   </div>
 
                   {/* Markup & Settings */}
                   <div className="grid grid-cols-3 gap-2">
                     <div className="space-y-1">
                       <Label className="text-[10px] text-muted-foreground">
                         Markup %
                       </Label>
                       <Input
                         type="number"
                         value={pendingImport.markup_percent}
                         onChange={(e) =>
                           updatePending({
                             markup_percent: parseFloat(e.target.value) || 0,
                           })
                         }
                         className="h-7 text-xs"
                       />
                     </div>
                     <div className="space-y-1">
                       <Label className="text-[10px] text-muted-foreground">
                         Speed
                       </Label>
                       <Select
                         value={pendingImport.speed}
                         onValueChange={(v) =>
                           updatePending({
                             speed: v as "slow" | "medium" | "fast" | "instant",
                           })
                         }
                       >
                         <SelectTrigger className="h-7 text-xs">
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="instant">Instant</SelectItem>
                           <SelectItem value="fast">Fast</SelectItem>
                           <SelectItem value="medium">Medium</SelectItem>
                           <SelectItem value="slow">Slow</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                     <div className="space-y-1">
                       <Label className="text-[10px] text-muted-foreground">
                         Quality
                       </Label>
                       <Select
                         value={pendingImport.quality}
                         onValueChange={(v) =>
                           updatePending({
                             quality: v as "standard" | "premium" | "ultra",
                           })
                         }
                       >
                         <SelectTrigger className="h-7 text-xs">
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="standard">Standard</SelectItem>
                           <SelectItem value="premium">Premium</SelectItem>
                           <SelectItem value="ultra">Ultra</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                   </div>
 
                   {/* Price Preview */}
                   <div className="flex justify-between text-xs pt-1 border-t">
                     <span className="text-muted-foreground">Final Price:</span>
                     <span className="font-medium">
                       $
                       {getFinalPrice(
                         pendingImport.price,
                         pendingImport.markup_percent
                       ).toFixed(3)}
                       /1K
                     </span>
                   </div>
                 </div>
               )}
             </>
           )}
         </TabsContent>
       </Tabs>
     </div>
   );
 };