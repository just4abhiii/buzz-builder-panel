

# Admin Email Broadcast System

## Overview
Admin panel mein ek professional email broadcast feature add karunga jisse admin sabhi registered users ko ek sath email bhej sake. Ye bilkul password reset email jaise professional aur branded dikhega - Digital Fame identity ke saath.

## Key Features

### 1. Rich Email Composer
- **Header/Title** - Eye-catching headline for the email
- **Body Content** - Paragraph text with support for:
  - Emojis support
  - Line breaks / paragraphs
  - Multiple sections
- **Call-to-Action Button** (optional) - Link to website
- **Email Type Selection:**
  - New Feature Announcement
  - Maintenance Notice
  - New Service Launch
  - General Update

### 2. Professional Email Template
Existing password reset email jaisa professional design:
- Digital Fame logo + branding
- Gradient divider
- Clean card-based layout
- Footer with social links
- Dynamic icon based on email type (rocket for new feature, wrench for maintenance, etc.)

### 3. Broadcast Controls
- Preview email before sending
- Send to all users (23 currently registered)
- Batch sending to handle large user counts
- Success/failure tracking

---

## Technical Implementation

### Files to Create

#### 1. New Admin Page: `src/pages/AdminBroadcast.tsx`
- Rich text composer form
- Email type dropdown
- Preview button (opens modal)
- Send button with confirmation
- History of sent broadcasts

#### 2. React Email Template: `supabase/functions/send-broadcast-email/_templates/broadcast.tsx`
- Professional branded template
- Dynamic content sections
- Support for different email types with unique icons
- CTA button section

#### 3. Edge Function: `supabase/functions/send-broadcast-email/index.ts`
- Fetches all user emails from profiles table
- Renders React Email template
- Sends emails via Resend API
- Uses background processing for large batches
- Returns success count

#### 4. Database Table: `broadcast_emails`
Stores broadcast history for admin reference:
```
- id (uuid)
- subject (text)
- heading (text)
- content (text)
- email_type (text: announcement, maintenance, service_launch, general)
- cta_text (text, nullable)
- cta_url (text, nullable)
- total_sent (integer)
- sent_at (timestamp)
- sent_by (uuid - admin user_id)
```

### Files to Modify

#### 1. `src/App.tsx`
- Add new route: `/admin/broadcast`

#### 2. `src/components/layout/DashboardSidebar.tsx`
- Add "Broadcast" link in admin section with Mail icon

#### 3. `supabase/config.toml`
- Add `send-broadcast-email` function config

---

## Email Template Design

```text
+----------------------------------------+
|     [Logo]  Digital Fame              |
|     ================================  |
|                                        |
|     +------------------------------+   |
|     |      [Type Icon Emoji]       |   |
|     |                              |   |
|     |   [Heading - Large Text]     |   |
|     |                              |   |
|     |   [Content Paragraphs...]    |   |
|     |                              |   |
|     |   [ CTA Button (optional) ]  |   |
|     |                              |   |
|     +------------------------------+   |
|                                        |
|     --------------------------------   |
|     Grow your digital presence         |
|     Instagram • Twitter • Website      |
|     © 2026 Digital Fame               |
+----------------------------------------+
```

## UI Composer Design

```text
+------------------------------------------+
|  📧 Email Broadcast                      |
|  Send announcements to all users         |
+------------------------------------------+
|                                          |
|  Email Type:  [ Dropdown ▼ ]             |
|  - 🚀 New Feature                        |
|  - 🔧 Maintenance                        |
|  - ⭐ New Service                        |
|  - 📢 General Update                     |
|                                          |
|  Subject Line:                           |
|  [ Exciting New Feature Launch! ]        |
|                                          |
|  Heading:                                |
|  [ Introducing Quick Drip Feed! ]        |
|                                          |
|  Content:                                |
|  +--------------------------------------+|
|  | We're excited to announce our       ||
|  | latest feature that helps you...    ||
|  | 🎉 Feature 1                         ||
|  | ⚡ Feature 2                         ||
|  +--------------------------------------+|
|                                          |
|  [ ] Add CTA Button                      |
|      Button Text: [ Learn More ]         |
|      Button URL: [ https://... ]         |
|                                          |
|  +----------------+  +------------------+|
|  | 👁️ Preview    |  | 📤 Send to All   ||
|  +----------------+  +------------------+|
|                                          |
+------------------------------------------+
```

## Security

- Admin-only access via `AdminRoute` component
- Service role key for fetching all user emails
- JWT validation in edge function
- RLS policies on broadcast_emails table (admin insert/select only)

## Performance

- Background processing with `EdgeRuntime.waitUntil()` for large batches
- Batch sending (50 emails per batch) with small delays
- Immediate UI response while emails send in background

