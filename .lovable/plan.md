

# Plan: Direct Provider Service Import in Combo Bundle Creator

## Overview
Currently, when creating a Combo Bundle, admin can only select from **already imported services** in the database. This plan adds the ability to **directly fetch and import services from providers** within the combo creation dialog, with full customization options including individual pricing markup per service.

---

## Current Limitations
- Services dropdown only shows services already in the `services` table
- No way to import new services directly while creating a combo
- All services in a combo share the same provider, but no direct import flow
- No individual pricing/markup control per combo item

---

## Proposed Solution

### New UI Flow
1. Provider select → Auto-fetch available services from provider API
2. For each Bundle Component:
   - **Service Selection Mode Toggle**: "From Imported" vs "Import New"
   - When "Import New" selected:
     - Search/filter provider services
     - Show service details (price, min/max, drip feed)
     - Allow customization: Name, Markup %, Speed, Quality
   - When service is selected for combo, it gets auto-imported to `services` table

---

## Technical Implementation

### 1. New Component: `ComboServicePicker.tsx`
A reusable picker component that combines:
- Tabs: "Imported Services" | "Import from Provider"
- Provider services search with pagination
- Individual service customization (name, markup %, etc.)

**Props:**
```typescript
interface ComboServicePickerProps {
  providerId: string;
  selectedServiceId: string;
  onServiceSelect: (serviceId: string, isNewImport: boolean) => void;
  importedServices: Service[];
  providerServices: ProviderServiceItem[];
  isLoadingProvider: boolean;
}
```

### 2. Update `ComboItemInput` Interface
```typescript
interface ComboItemInput {
  id: string;
  service_id: string;
  engagement_type: string;
  ratio_percent: number;
  is_base: boolean;
  default_drip_qty_per_run: number;
  default_drip_interval: number;
  default_drip_interval_unit: string;
  sort_order: number;
  // NEW FIELDS for pending imports
  pending_import?: {
    provider_service_id: string;
    name: string;
    category: string;
    price: number;
    min_quantity: number;
    max_quantity: number;
    drip_feed_enabled: boolean;
    markup_percent: number;
    speed: string;
    quality: string;
    description?: string;
  };
}
```

### 3. Update `AdminComboServices.tsx`
1. **Add state for provider services:**
   ```typescript
   const [providerServices, setProviderServices] = useState<ProviderServiceItem[]>([]);
   const fetchProviderServices = useFetchProviderServices();
   ```

2. **Auto-fetch when provider selected:**
   ```typescript
   useEffect(() => {
     if (providerId) {
       fetchProviderServices.mutateAsync(providerId).then(result => {
         setProviderServices(result.services);
       });
     }
   }, [providerId]);
   ```

3. **Enhanced service selection per item:**
   - Add tabs for "Existing" vs "Import New"
   - Show provider services list with search
   - Add individual markup % input per item
   - Add name customization field

4. **Update `handleSave` logic:**
   - First, bulk import all pending services
   - Then create combo with newly imported service IDs

### 4. New Fields in Combo Item Card
```
┌────────────────────────────────────────────────────────────┐
│ 👁 Views (Base)                                        [X] │
├────────────────────────────────────────────────────────────┤
│ [Imported ▼] | [Import New ▼]                              │
│                                                             │
│ [Import New Selected]                                       │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Search: [________________] Category: [All ▼]        │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ ◉ 10020 - TikTok Views HQ    $0.50/1K   Min:100    │    │
│ │ ○ 10021 - TikTok Views Fast  $0.80/1K   Min:50     │    │
│ │ ○ 10022 - TikTok Views Slow  $0.30/1K   Min:500    │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ Custom Name: [TikTok HQ Views Premium___________]          │
│ Markup %: [25___] → Final: $0.625/1K                       │
│                                                             │
│ Ratio: [100] [✓] Base    Qty/Run: [100]                    │
│ Interval: [30] [Minutes ▼]                                  │
└────────────────────────────────────────────────────────────┘
```

### 5. Update `handleSave` Function
```typescript
const handleSave = async () => {
  // Step 1: Import any pending services
  const pendingImports = items
    .filter(i => i.pending_import)
    .map(i => i.pending_import!);
  
  let importedServiceIds: Record<string, string> = {};
  
  if (pendingImports.length > 0) {
    const imported = await importServices.mutateAsync(pendingImports);
    // Map provider_service_id to new service UUID
    imported.forEach(s => {
      importedServiceIds[s.provider_service_id] = s.id;
    });
  }
  
  // Step 2: Build final items with resolved service IDs
  const finalItems = items.map((item, idx) => ({
    service_id: item.pending_import 
      ? importedServiceIds[item.pending_import.provider_service_id]
      : item.service_id,
    engagement_type: item.engagement_type,
    ratio_percent: item.ratio_percent,
    // ... rest of fields
  }));
  
  // Step 3: Create/update combo
  if (editingCombo) {
    await updateCombo.mutateAsync({ id: editingCombo.id, ...input });
  } else {
    await createCombo.mutateAsync(input);
  }
};
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/AdminComboServices.tsx` | Main UI changes - add import flow, individual markup, enhanced picker |
| `src/hooks/useComboServices.ts` | Update types to support pending imports (optional) |
| `src/hooks/useImportServices.ts` | Reuse existing hook for importing |

---

## Key Features Summary
1. **Direct Provider Import** - Fetch and select services directly from provider API
2. **Individual Markup %** - Set different profit margins per service in combo
3. **Name Customization** - Edit service names before import
4. **Speed/Quality/Drip Settings** - Full customization like main import dialog
5. **Search & Filter** - Find services quickly from provider's catalog
6. **Auto-Import on Save** - Services get imported automatically when combo is saved

---

## Edge Cases Handled
- Service already imported → Use existing service ID
- Provider API error → Show error, allow retry
- Empty search results → Show helpful message
- Save with mix of existing + new services → Import new first, then create combo

