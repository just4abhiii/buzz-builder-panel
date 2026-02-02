
# Plan: Unified Template System

## Overview
Currently there are two separate template systems that are not connected:
1. **Save as Template** button saves to `order_templates` table
2. **Quick Presets** in drip-feed section uses `user_speed_templates` table

This plan will unify them so:
- New templates created via "Save as Template" appear in Quick Presets
- Editing templates from Order page updates them in Settings page too
- Single source of truth for all user templates

---

## Implementation Steps

### Step 1: Update SaveTemplateDialog
Modify the "Save as Template" dialog to save to `user_speed_templates` table instead of `order_templates`.

**Changes:**
- Import `useCreateUserSpeedTemplate` from `useUserSpeedTemplates.ts`
- Change the save logic to create a user speed template
- Add icon and color selection options (optional, can default to "zap" and "primary")

### Step 2: Add Query Cache Invalidation
Ensure when a template is created, edited, or deleted, the Quick Presets grid updates immediately.

**Changes:**
- The hooks already invalidate `["user-speed-templates"]` query key
- Both Settings page and Order page use the same hook, so changes will sync automatically

### Step 3: Verify Edit Flow
The `EditSpeedTemplateDialog` already uses `useUpdateUserSpeedTemplate` and `useDeleteUserSpeedTemplate` hooks that:
- Update/delete from `user_speed_templates` table
- Invalidate the cache so both pages stay in sync

---

## Technical Details

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/orders/SaveTemplateDialog.tsx` | Switch from `order_templates` to `user_speed_templates` |

### Code Changes

**SaveTemplateDialog.tsx:**
```tsx
// Change import
- import { useCreateTemplate, CreateTemplateInput } from "@/hooks/useOrderTemplates";
+ import { useCreateUserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";

// Update the hook usage
- const createTemplate = useCreateTemplate();
+ const createSpeedTemplate = useCreateUserSpeedTemplate();

// Update save handler to create speed template
const handleSave = async () => {
  if (!name.trim()) return;

  await createSpeedTemplate.mutateAsync({
    name: name.trim(),
    runs: templateData.drip_runs || 5,
    interval_value: templateData.drip_interval || 30,
    interval_unit: templateData.drip_interval_unit || "minutes",
    icon: "zap",          // Default icon
    color: "primary",     // Default color
    service_id: templateData.service_id || null,
  });

  setName("");
  onOpenChange(false);
};
```

### Interface Update
Update the props interface to match the new data structure:
```tsx
interface SaveTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateData: {
    service_id?: string;
    drip_runs?: number;
    drip_interval?: number;
    drip_interval_unit?: "minutes" | "hours" | "days";
  };
}
```

---

## User Flow After Implementation

1. **Create Template from Order Page:**
   - User configures drip-feed settings (88 batches, 30 min interval)
   - Clicks "Save as Template" button
   - Enters name → Saves
   - New template instantly appears in Quick Presets grid

2. **Edit Template from Order Page:**
   - User hovers over their template in Quick Presets
   - Clicks edit (pencil) button
   - Makes changes → Saves
   - Template updates in both Order page AND Settings page

3. **Delete Template:**
   - User can delete from either Order page or Settings page
   - Template removed from both locations

---

## Benefits

- Single source of truth for templates
- Real-time sync between Order page and Settings page
- No duplicate data in database
- Cleaner, more maintainable code
