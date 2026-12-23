# Design Handoff – ENG-139055

## 1. Visual & Brand Direction

- **Style:** Clean monochromatic corporate design.
- **No Rogue Hex Colors:** Stick strictly to the approved neutral grayscale palette (white, light gray surfaces, charcoal/black text, neutral borders) plus the **explicitly required red error highlight** for invalid form fields. Do not introduce unapproved brand colors, gradients, or decorative accent palettes.
- **No Additional Design Systems:** Do not introduce external UI frameworks or third-party design systems (e.g., Material UI, Chakra, Bootstrap, Tailwind presets beyond approved corporate styles).

## 2. Spacing System

All layout, component padding, margins, and vertical/horizontal gaps must use consistent **`16px`** and **`32px`** spacing steps:

| Token | Value | Intended Usage |
| :--- | :--- | :--- |
| `space-sm` / `16px` | `16px` | Inner card padding, form field gaps, label-to-input spacing, button group gaps. |
| `space-lg` / `32px` | `32px` | Page section separation, major container margins, header-to-content spacing. |

## 3. UI States & Accessibility Alignment

- **Empty State:** Centered or clearly structured container with `32px` vertical padding displaying `"No data found"` in high-contrast corporate text.
- **Loading State:** Non-blocking visual loading indicator (with `16px` spacing) during asynchronous operations, paired with `aria-busy="true"` and `role="status"`.
- **Invalid Input State:** Offending input border and inline error message highlighted in red, paired with `aria-invalid="true"` and `aria-describedby` so color is never the sole indicator.
- **Accessibility Target:** 100% Lighthouse Accessibility score, clear focus outlines (`2px` solid high-contrast ring), native semantic HTML controls, and full keyboard navigation.
