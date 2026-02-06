

# Icon aur Email Type Fully Customizable

## Samajh
Aapko chahiye ki:
1. **Icons** - Jo dropdown mein show hote hain, wo admin khud add/edit/delete kar sake
2. **Email Types** - Jo "New Feature", "Maintenance" types hain, wo bhi admin customize kar sake (Gmail labels jaisa)

Dono cheezein abhi code mein hardcoded hain - admin naye add nahi kar sakta.

---

## Solution

### Part 1: Email Types Table (Gmail Labels jaisa)

Naya database table banayenge `email_types`:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | varchar | Display name (e.g., "Special Offer") |
| value | varchar | Unique key (e.g., "promo") |
| icon | varchar | Emoji (e.g., "🎁") |
| color | varchar | Badge color class |
| is_active | boolean | Active/Inactive |
| sort_order | integer | Display order |

Default 6 types add karenge:
- 🚀 New Feature
- 🔧 Maintenance
- ⭐ New Service
- 📢 General Update
- 🎁 Special Offer
- 🔒 Security Alert

### Part 2: Enhanced Icon Picker

Icon picker mein 50+ emojis add karenge organized by category:

```text
General:   📧 📢 📣 💬 📝 📌 📋 ✉️
Celebrate: 🎉 🎊 🎁 🎈 ✨ 🌟 💫 🎯
Business:  💰 💵 💎 📈 📊 🏆 👑 💳
Tech:      🚀 ⚡ 🔧 ⚙️ 💻 🔌 📱 🌐
Marketing: 🔥 💥 ⭐ ❤️ 👍 👏 🙌 💪
Alerts:    ⚠️ 🚨 ℹ️ ✅ ❌ 🆕 🔔 🔐
```

Grid layout mein tabs ke saath display hoga.

---

## File Changes

### Database Migration
- `email_types` table create
- 6 default types insert
- Admin-only RLS policies

### New Files

**src/hooks/useEmailTypes.ts**
```text
- useEmailTypes() - active types fetch
- useAllEmailTypes() - all types (admin)
- useCreateEmailType() - naya type add
- useUpdateEmailType() - edit
- useDeleteEmailType() - delete
```

**src/components/admin/EmailTypeDialog.tsx**
- Name input
- Value (auto-generate from name)
- Icon picker (emoji grid)
- Color picker (badge color)
- Sort order

**src/components/admin/EmailTypeManager.tsx**
- List all email types with edit/delete
- Add new type button

**src/components/admin/IconPicker.tsx**
- Reusable grid-based emoji picker
- Category tabs
- 50+ emojis

### Updated Files

**src/components/admin/EmailTemplateDialog.tsx**
- Remove hardcoded `ICONS` array
- Use `IconPicker` component
- Remove hardcoded `EMAIL_TYPES`
- Fetch from database using hook

**src/pages/AdminBroadcast.tsx**
- Remove hardcoded `EMAIL_TYPES`
- Fetch from database
- Add `EmailTypeManager` at bottom (templates ke saath)

---

## UI Layout

Admin Broadcast page pe bottom mein:

```text
┌──────────────────────────────────────────────┐
│ 📋 Email Templates                  [+ Add]  │
│ ┌─────────────────────────────────────────┐  │
│ │ 🚀 New Feature Launch      ✏️ 🗑️       │  │
│ │ 🎁 Special Offer           ✏️ 🗑️       │  │
│ └─────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│ 🏷️ Email Types                      [+ Add]  │
│ ┌─────────────────────────────────────────┐  │
│ │ 🚀 New Feature    [blue]    ✏️ 🗑️       │  │
│ │ 🔧 Maintenance    [amber]   ✏️ 🗑️       │  │
│ │ ⭐ New Service    [purple]  ✏️ 🗑️       │  │
│ │ 📢 General        [green]   ✏️ 🗑️       │  │
│ │ 🎁 Special Offer  [pink]    ✏️ 🗑️       │  │
│ └─────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

---

## Result

Admin ab:
- Naye Email Types add kar sakta hai (Gmail labels jaisa)
- Existing types edit/delete kar sakta hai
- Icon picker mein 50+ emojis milenge category-wise
- Templates mein bhi same dynamic types use honge
- Sab kuch database-driven - code changes ki zaroorat nahi

