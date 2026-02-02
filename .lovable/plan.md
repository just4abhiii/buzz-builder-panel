
# User Custom Speed Templates Plan

## Overview
Aap chahte ho ki users apne khud ke speed templates bana sake Settings page mein - jaise "Fast", "Natural", "Safe" wale presets currently Order page pe dikhte hain. User apne hisab se quantity, time interval customize karke template save karega jo unke account mein linked hoga. Fir order karte waqt woh apna template select karke turant order place kar sakta hai.

## Current System Analysis
Abhi system mein:
1. **DripFeedSection.tsx** - 3 hardcoded presets hain (Fast, Natural, Safe)
2. **drip_presets** table - Database mein presets store hote hain jo admin level pe manage hote hain
3. **order_templates** table - Order configurations save hote hain service ke saath

## Solution Design
Ek naya **"My Speed Templates"** section Settings page mein add karenge jahan users:
- Apna template name de sakte hain (e.g., "My Fast Boost")
- Batches (runs) set kar sakte hain
- Interval time set kar sakte hain (minutes/hours/days)
- Icon aur color choose kar sakte hain
- Templates ko edit/delete kar sakte hain

## Implementation Steps

### Step 1: Database Changes
`user_speed_templates` naam ka naya table banayenge:
- `id` - Unique ID
- `user_id` - User ka ID (linked to their account)
- `name` - Template naam (e.g., "Ultra Fast")
- `runs` - Number of batches
- `interval_value` - Interval number
- `interval_unit` - minutes/hours/days
- `icon` - Icon type (zap, rocket, shield, etc.)
- `color` - Template color (warning, success, primary, etc.)
- `is_default` - Default preset hai ya nahi
- `created_at`, `updated_at`

RLS policies user-specific access ke liye.

### Step 2: New Hook - useUserSpeedTemplates
```text
- useUserSpeedTemplates() - User ke templates fetch karne ke liye
- useCreateUserSpeedTemplate() - Naya template create karne ke liye  
- useUpdateUserSpeedTemplate() - Template update karne ke liye
- useDeleteUserSpeedTemplate() - Template delete karne ke liye
```

### Step 3: Settings Page mein Speed Templates Section
Settings page mein naya card add karenge:
- Templates ki list with edit/delete buttons
- "Add New Template" button with dialog form
- Form fields: Name, Batches, Interval, Unit, Icon, Color
- Live preview dikhayega ki template kaise kaam karega

### Step 4: DripFeedSection mein User Templates Integration
Order page ke DripFeedSection component mein:
- Default presets (Fast, Natural, Safe) ke saath user ke custom templates bhi dikhenge
- User templates ko special badge se identify karenge ("My Template")
- Templates select karne pe settings auto-apply ho jayengi

### Step 5: QuickDripFeed Page Integration  
Quick Drip-Feed page mein bhi user templates show honge service-specific filtering ke saath.

## User Flow
```text
1. User Settings > "My Speed Templates" pe jaata hai
2. "Create Template" button click karta hai
3. Form mein details bharta hai:
   - Name: "Daily Boost"
   - Batches: 10
   - Interval: 2 hours
   - Icon: Rocket
   - Color: Green
4. Save karta hai
5. Order page pe jaake Drip-Feed section mein apna template dikhta hai
6. Template select karta hai, link + quantity daalta hai
7. Order place ho jaata hai!
```

## Mobile Responsive
- Settings page mein templates grid 2 columns mobile pe
- Template cards touch-friendly 44px+ targets ke saath
- Dialogs full-width mobile pe

---

## Technical Details

### Database Schema (SQL)
```sql
CREATE TABLE user_speed_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  runs INTEGER NOT NULL DEFAULT 5,
  interval_value INTEGER NOT NULL DEFAULT 30,
  interval_unit TEXT NOT NULL DEFAULT 'minutes',
  icon TEXT DEFAULT 'zap',
  color TEXT DEFAULT 'primary',
  is_default BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS for user-specific access
ALTER TABLE user_speed_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own templates"
  ON user_speed_templates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own templates"  
  ON user_speed_templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON user_speed_templates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON user_speed_templates FOR DELETE
  USING (auth.uid() = user_id);
```

### Files to Create/Modify
1. **New:** `src/hooks/useUserSpeedTemplates.ts` - CRUD operations
2. **New:** `src/components/settings/SpeedTemplateCard.tsx` - Template card UI
3. **New:** `src/components/settings/CreateSpeedTemplateDialog.tsx` - Create/edit form
4. **Modify:** `src/pages/Settings.tsx` - Add templates section
5. **Modify:** `src/components/orders/DripFeedSection.tsx` - Show user templates
6. **Modify:** `src/pages/QuickDripFeed.tsx` - Integrate user templates

### Template Icon Options
- Zap (Fast)
- Rocket (Ultra Fast)
- TrendingUp (Natural)
- Shield (Safe)
- Clock (Slow)
- Timer (Custom)
- Sparkles (Premium)

### Template Color Options
- warning (Yellow/Orange)
- success (Green)
- primary (Blue)
- accent (Cyan)
- destructive (Red)
