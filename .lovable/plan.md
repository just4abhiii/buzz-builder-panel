

# Plan: Professional Dark Purple Color Theme

## Summary
Sabhi buttons aur primary elements ko **darker, more saturated indigo/purple** color mein update karenge jo zyada professional lagega. Reference images ke hisaab se deep violet/indigo gradient use karenge.

---

## What Will Change

### 1. Color Theme Update (`src/index.css`)
Current soft lavender primary → **Deeper Indigo/Violet**

| Element | Current | New |
|---------|---------|-----|
| Primary (Light) | `250 70% 55%` | `250 85% 48%` (deeper) |
| Primary (Dark) | `255 75% 65%` | `255 80% 58%` (richer) |
| Gradient | Soft purple-pink | Deep indigo to vivid purple |

### 2. Bottom Navigation Button (`src/components/layout/MobileBottomNav.tsx`)
- Center "Order" button: Darker purple gradient
- Active state: More vibrant indigo-purple

### 3. Service Card Buttons (`src/components/services/ServiceCard.tsx`)
- Action button: Deeper purple gradient
- Shadow: Purple-tinted shadow for premium feel

### 4. New Order Page (`src/pages/NewOrder.tsx`)
- Submit button: Darker professional gradient
- Drip-feed CTA: Deep indigo gradient

### 5. Global Button Styles (`src/components/ui/button.tsx`)
- Default button: Richer primary color
- Gradient variant: Deeper purple blend

---

## Color Changes

### Light Mode
```css
/* Before */
--primary: 250 70% 55%;  /* Soft indigo */

/* After */
--primary: 250 85% 48%;  /* Deep indigo */
```

### Dark Mode
```css
/* Before */
--primary: 255 75% 65%;  /* Light lavender */

/* After */
--primary: 255 80% 58%;  /* Rich violet */
```

### New Gradient Classes
```css
.gradient-deep-purple {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
}

.gradient-indigo-purple {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
}
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/index.css` | Deeper primary colors, new gradient classes |
| `src/components/layout/MobileBottomNav.tsx` | Darker center button gradient |
| `src/components/services/ServiceCard.tsx` | Deeper action button colors |
| `src/pages/NewOrder.tsx` | Professional submit button |
| `src/components/ui/button.tsx` | Richer gradient variants |

---

## Visual Impact

**Before:** Soft, light lavender/purple tones
**After:** Deep, saturated indigo-purple that looks more premium and professional

The changes will make the UI feel more polished while keeping the lavender aesthetic - just with more depth and saturation for a professional business look.

