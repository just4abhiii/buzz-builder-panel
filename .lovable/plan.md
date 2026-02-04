

# Engagement Combo Templates - Updated Implementation Plan

## User Requirements (Clarified)

1. **Alag Alag Drip Settings**: Combo ke andar har service (Views, Likes, Comments, etc.) ka **apna drip-feed setting** hoga - user har ek ke liye alag runs/interval set kar sakta hai
2. **Same Provider**: Ek combo bundle me sabhi services **ek hi provider** ke panel me hongi

---

## Updated UI Design

### Combo Order Page with Per-Service Drip Settings

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│  📦 TikTok Viral Bundle                                                         │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  Video Link:                                                                     │
│  ┌────────────────────────────────────────────────────────────────────────────┐ │
│  │ https://tiktok.com/@user/video/123                                         │ │
│  └────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                  │
│  Views Quantity: [10000___________] (Base)                                      │
│                                                                                  │
│  ═══════════════════════════════════════════════════════════════════════════════│
│  📊 ORDER BREAKDOWN - Each Service Has Its Own Drip Settings                    │
│  ───────────────────────────────────────────────────────────────────────────────│
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │ 👁️ VIEWS (10020 - TikTok Views)                                          │   │
│  │ Qty: 10,000  │  Price: $0.136  │  Min: 50 ✅                              │   │
│  │ ────────────────────────────────────────────────────────────────────────  │   │
│  │ Drip Settings:                                                            │   │
│  │ [200] per [30] [minutes ▼]  =  50 runs × 200 = 10,000 total             │   │
│  │ Speed: [⚡Fast] [📈Natural] [🛡️Safe] [⚙️Custom]                          │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │ ❤️ LIKES (10023 - TikTok Likes)                                          │   │
│  │ Qty: 200 (2%)  │  Price: $0.0048  │  Min: 10 ✅                           │   │
│  │ ────────────────────────────────────────────────────────────────────────  │   │
│  │ Drip Settings:                                                            │   │
│  │ [20] per [1] [hours ▼]  =  10 runs × 20 = 200 total                     │   │
│  │ Speed: [⚡Fast] [📈Natural] [🛡️Safe] [⚙️Custom]                          │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │ 💬 COMMENTS (6473 - TikTok Comments)                                      │   │
│  │ Qty: 20 (0.2%)  │  Price: $0.027  │  Min: 10 ✅                           │   │
│  │ ────────────────────────────────────────────────────────────────────────  │   │
│  │ Drip Settings:                                                            │   │
│  │ [5] per [2] [hours ▼]  =  4 runs × 5 = 20 total                         │   │
│  │ Speed: [⚡Fast] [📈Natural] [🛡️Safe] [⚙️Custom]                          │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │ 📥 SAVES (9405 - TikTok Saves)                                            │   │
│  │ Qty: 70 (0.7%)  │  Price: $0.001  │  Min: 10 ✅                           │   │
│  │ ────────────────────────────────────────────────────────────────────────  │   │
│  │ Drip Settings:                                                            │   │
│  │ [10] per [30] [minutes ▼]  =  7 runs × 10 = 70 total                    │   │
│  │ Speed: [⚡Fast] [📈Natural] [🛡️Safe] [⚙️Custom]                          │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │ 🔄 SHARES (8066 - TikTok Shares)                                          │   │
│  │ Qty: 30 (0.3%)  │  Price: $0.001  │  Min: 10 ✅                           │   │
│  │ ────────────────────────────────────────────────────────────────────────  │   │
│  │ Drip Settings:                                                            │   │
│  │ [10] per [1] [hours ▼]  =  3 runs × 10 = 30 total                       │   │
│  │ Speed: [⚡Fast] [📈Natural] [🛡️Safe] [⚙️Custom]                          │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
│  ═══════════════════════════════════════════════════════════════════════════════│
│  💰 SUMMARY                                                                      │
│  ───────────────────────────────────────────────────────────────────────────────│
│  Total Orders: 5 (to same provider panel)                                       │
│  Total Quantity: 10,320                                                         │
│  Total Price: $0.1701                                                           │
│                                                                                  │
│  [💾 Save as My Template]                                                       │
│                                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────────┐ │
│  │   🚀 Place 5 Orders to Provider • $0.1701                                  │ │
│  └────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Table 1: `combo_services` (Bundle Definitions)

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | text | "TikTok Viral Bundle" |
| platform | text | "tiktok", "instagram", "youtube", "twitter" |
| provider_id | text | **FK to providers** - Same provider for all services |
| description | text | Bundle description |
| icon | text | "rocket", "sparkles" |
| color | text | "violet", "blue" |
| is_active | boolean | Enable/disable |
| sort_order | integer | Display order |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### Table 2: `combo_service_items` (Bundle Components with Default Drip)

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| combo_id | uuid | FK to combo_services |
| service_id | uuid | FK to services |
| engagement_type | text | 'views', 'likes', 'comments', 'saves', 'shares' |
| ratio_percent | decimal(6,3) | 100.000 for views, 2.000 for likes |
| is_base | boolean | true for Views |
| **default_drip_qty_per_run** | integer | Default qty per run for this service |
| **default_drip_interval** | integer | Default interval |
| **default_drip_interval_unit** | text | 'minutes', 'hours', 'days' |
| sort_order | integer | |
| created_at | timestamptz | |

### Table 3: `combo_orders` (Parent Order Tracking)

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| combo_order_number | serial | Display number |
| user_id | uuid | FK to auth.users |
| combo_service_id | uuid | FK to combo_services |
| link | text | Video/post link |
| base_quantity | integer | User-entered Views qty |
| total_price | decimal | Sum of all sub-orders |
| status | text | pending, processing, partial, completed |
| created_at | timestamptz | |
| updated_at | timestamptz | |

**Note**: No drip settings here - each child order has its own!

### Table 4: `combo_order_items` (Links to Individual Provider Orders)

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| combo_order_id | uuid | FK to combo_orders |
| order_id | uuid | FK to orders |
| engagement_type | text | 'views', 'likes', etc. |
| quantity | integer | Actual quantity ordered |
| created_at | timestamptz | |

**Note**: Each `order_id` references `orders` table which has its own `drip_runs`, `drip_interval`, `drip_interval_unit`, `drip_quantity_per_run`.

### Table 5: `user_combo_templates` (User Saved Templates with Custom Drip)

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | FK to auth.users |
| combo_service_id | uuid | FK to combo_services |
| name | text | "My Viral Settings" |
| **custom_settings** | jsonb | Per-service drip settings |
| created_at | timestamptz | |

Custom settings JSON structure:
```json
{
  "service_item_id_1": {
    "drip_qty_per_run": 200,
    "drip_interval": 30,
    "drip_interval_unit": "minutes"
  },
  "service_item_id_2": {
    "drip_qty_per_run": 20,
    "drip_interval": 1,
    "drip_interval_unit": "hours"
  }
}
```

---

## Admin Interface - Same Provider Enforcement

### Create Bundle Form

```text
┌─────────────────────────────────────────────────────────────────┐
│  Create Engagement Bundle                                       │
├─────────────────────────────────────────────────────────────────┤
│  Name: [TikTok Viral Bundle____________]                        │
│  Platform: [TikTok ▼]                                          │
│                                                                  │
│  🏪 Provider: [YoYoMedia ▼]  ← All services must be from this │
│                                                                  │
│  📊 Bundle Components (Services from YoYoMedia only):           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Type       │ Service (filtered by provider)  │ Ratio    │   │
│  │────────────│─────────────────────────────────│──────────│   │
│  │ 👁️ Views   │ [10020 - TikTok Views      ▼]  │ 100%     │   │
│  │ ❤️ Likes   │ [10023 - TikTok Likes      ▼]  │ 2.0%     │   │
│  │ 💬 Comments│ [6473 - TikTok Comments    ▼]  │ 0.2%     │   │
│  │ 📥 Saves   │ [9405 - TikTok Saves       ▼]  │ 0.7%     │   │
│  │ 🔄 Shares  │ [8066 - TikTok Shares      ▼]  │ 0.3%     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Default Drip Settings per Service:                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 👁️ Views:    [200] per [30] [minutes]                    │   │
│  │ ❤️ Likes:    [20] per [1] [hours]                        │   │
│  │ 💬 Comments: [5] per [2] [hours]                         │   │
│  │ 📥 Saves:    [10] per [30] [minutes]                     │   │
│  │ 🔄 Shares:   [10] per [1] [hours]                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│              [Cancel]                    [Save Bundle]          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Edge Function: `process-combo-order`

```text
Input:
{
  combo_order_id: "uuid",
  service_items: [
    {
      service_id: "uuid",
      engagement_type: "views",
      quantity: 10000,
      drip_qty_per_run: 200,
      drip_interval: 30,
      drip_interval_unit: "minutes"
    },
    {
      service_id: "uuid",
      engagement_type: "likes", 
      quantity: 200,
      drip_qty_per_run: 20,
      drip_interval: 1,
      drip_interval_unit: "hours"
    },
    // ... more services
  ]
}

Processing Flow:
1. Validate total price against wallet
2. Deduct from wallet
3. For each service_item:
   a. Create order in `orders` table with:
      - service_id
      - quantity
      - link (from combo_order)
      - is_drip_feed: true
      - drip_runs: calculated from qty / drip_qty_per_run
      - drip_interval: from user input
      - drip_interval_unit: from user input
      - drip_quantity_per_run: from user input
   b. Link order to combo_order via combo_order_items
   c. Call process-order function (sends to provider)
4. Update combo_order status
```

---

## Per-Service Drip Calculation

```typescript
// For each service in combo
const calculateDripSettings = (
  totalQuantity: number,        // e.g., 200 likes
  qtyPerRun: number,            // e.g., 20 per run
  minQty: number                // Provider min (10)
) => {
  // Ensure per-run meets minimum
  const actualQtyPerRun = Math.max(qtyPerRun, minQty);
  
  // Calculate runs
  const runs = Math.floor(totalQuantity / actualQtyPerRun);
  
  // Effective total (rounded down)
  const effectiveTotal = runs * actualQtyPerRun;
  
  return {
    drip_quantity_per_run: actualQtyPerRun,
    drip_runs: runs,
    effective_quantity: effectiveTotal
  };
};

// Example: 200 Likes with 20 per run
// runs = 200 / 20 = 10
// effective = 10 × 20 = 200
// Provider gets: quantity=20, runs=10, interval=60 (1 hour)
```

---

## Order Table Structure (Existing - Already Supports This!)

Each order in `orders` table already has:
- `drip_runs` - number of runs
- `drip_interval` - interval value
- `drip_interval_unit` - minutes/hours/days
- `drip_quantity_per_run` - qty per run

So when combo creates 5 orders, each can have **different drip settings**!

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/pages/ComboOrder.tsx` | User combo order page with per-service drip |
| `src/pages/AdminComboServices.tsx` | Admin bundle management with provider filter |
| `src/hooks/useComboServices.ts` | Fetch combo bundles |
| `src/hooks/useComboOrders.ts` | Create/track combo orders |
| `src/hooks/useUserComboTemplates.ts` | User saved templates with custom drip |
| `src/components/orders/ComboServiceCard.tsx` | Per-service card with drip settings |
| `src/lib/engagementTypes.ts` | Engagement type icons & colors |
| `supabase/functions/process-combo-order/index.ts` | Multi-order processor |

## Files to Modify

| File | Change |
|------|--------|
| `src/App.tsx` | Add routes |
| `src/components/layout/DashboardSidebar.tsx` | Add "Combo Packs" nav item |

---

## Key Points Summary

| Aspect | Implementation |
|--------|---------------|
| **Drip Settings** | Each service in combo has its **own** drip settings |
| **Provider** | All services in a combo from **same provider** |
| **User Editing** | User can adjust each service's drip before ordering |
| **Save Template** | Saves per-service drip settings in JSON |
| **Processing** | Creates N separate orders, each with own drip params |
| **Provider Panel** | Each order goes to same provider with correct drip settings |

---

## Implementation Phases

### Phase 1: Database Setup
1. Create 5 tables with provider_id in combo_services
2. Add default_drip fields in combo_service_items
3. Add RLS policies
4. Add indexes

### Phase 2: Admin Interface
1. Provider selector (filters available services)
2. Service selector per engagement type
3. Default drip settings per service
4. Validation: all services must be from selected provider

### Phase 3: User Interface
1. Platform/bundle selection
2. Per-service drip configuration cards
3. Speed preset buttons per service
4. Real-time total calculation
5. Save template functionality

### Phase 4: Backend
1. `process-combo-order` edge function
2. Create orders with individual drip settings
3. Call `process-order` for each (sends to same provider)
4. Handle partial failures

