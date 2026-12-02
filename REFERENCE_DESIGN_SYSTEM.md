# NM Infotech Automation Cloud — Reference Design System (REFERENCE_DESIGN_SYSTEM.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Source Directives:** [brain2.md](./brain2.md) (Section 4) & All 18 Uploaded Reference Images (`reference_images/`)  
> **Design Philosophy:** Modern, clean, high-density enterprise SaaS with cohesive typography, pastel accents, and zero visual clutter.

---

## 1. Screen-by-Screen Reference Image Mapping

A complete visual and functional analysis of all 18 uploaded reference images from the user's reference archive was conducted:

| Image Filename | Screen Title / URL | Core Function & Visual Elements | Key Design Patterns Observed |
| :--- | :--- | :--- | :--- |
| **Screenshot 1** | `https://gmb.businessgroww.com/reviews-automation` | Public Pricing & Value Prop for AI Review Growth System (₹1,999/yr) | Dark navy feature card on deep slate background; blue CTA button (`Get Started ->`); clean bullet points with green checkmarks. |
| **Screenshot 2** | `https://gmb.businessgroww.com/dashboard` (Plans) | In-App SaaS Subscription Matrix: 7-Day Free Trial, Starter Pro (₹6k/yr), Basic Business (₹10k/yr), Enterprise Suite (₹30k/yr) | Segmented Monthly/Yearly toggle with `"SAVE 50%"` pill; rounded-2xl white cards; `"POPULAR CHOICE"` & `"BEST VALUE"` top badges; `#7065f0` primary buttons. |
| **Screenshot 3** | `Confirm Billing Details` Modal | B2B Billing Checkout Form: Name, Email, Phone, Address, Coupon Code (`WELCOME` applied 5% off) | Clean 2-column form inputs; coupon badge with green checkmark; total price display; prominent purple `"Proceed to Payment"` button. |
| **Screenshot 4** | `https://gmb.businessgroww.com/invoice/ccc595d1-...` | Tax Invoice View / Print Preview | Formal B2B layout: Billed By (Business Groww, Noida) vs. Billed To; Place of Supply (97); Item Table with SKU, QTY, Rate, Discount, Amount, Grand Total. |
| **Screenshot 5** | Dashboard Empty State (`/dashboard`) | Empty State: "Connect Your Google Business Profile" | Centered globe/profile icon inside a soft purple container; dark pill CTA button `"⚡ Connect Profile Now"`. |
| **Screenshot 6** | `Control Center / Settings / Connections` | Multi-provider connection hub: Google Business Profile, API Access & Automation Webhooks (Enterprise) | Top sub-navigation tabs (Account, Connections, Billing, Support); white cards with provider logo on left, action button on right (`Connect Google`, `Upgrade to Enterprise`). |
| **Screenshot 7** | `Verify GMB Listing Connection Selection` | Multi-location selection modal/list | Lists all authorized locations discovered from Google account (`Natasha PG In Saket`, `Gopala Sweets`, `WhatsBroadcaster`) with checkboxes and location IDs; top card shows `LINKED` badge in green. |
| **Screenshot 8** | GMB Listing Connected State | Active listing card: `WhatsBroadcaster` | Linked status with green checkmark; `"Unlink"` button with light gray border. |
| **Screenshot 9** | GMB Automation Dashboard (Upper View) | GMB Active Listing, Automation Tasks Grid, Performance KPI Cards | Three top cards: Profile details with `VERIFIED` green badge; Automation tasks (`AI REPLIES`, `GMB UPDATES`, `CITATIONS`, `AUTO-REPLY: OFF`); Right status card (`Pending Response`, `Total Scanned Reviews`). |
| **Screenshot 10** | GMB Automation Dashboard (Lower View) | MoM Performance Bar Chart & Tracked Keywords | `Live Performance MoM` bar chart (Months Apr–Sep) with purple & green bars; `257 DIRECTION REQUESTS`, `1,330 SEARCH IMPRESSIONS`; Tracked Keywords search input with `+` button. |
| **Screenshot 11** | `Reply Settings` (`/reviews/settings`) | Review Gating Portal Link & QR Code Generation | Sub-tabs (Queue, Settings); URL copy input; `"Show QR Code"` purple button; `"Download Printable Flyer (PDF)"` emerald button; Google Review Direct Link accordion. |
| **Screenshot 12** | `Reply Settings` (QR Code Expanded) | QR Code Modal Preview | High-resolution QR code rendering; `"Download QR Image (PNG)"` amber button; `"Open Image ↗"` direct link. |
| **Screenshot 13** | Customer AI Review Generator Settings | QR Gating Portal Configuration | Number of options slider (1 to 5 options, default 2); Review length segmented control (`Short`, `Medium`, `Long`); Positive review auto-reply toggle (4–5 ★). |
| **Screenshot 14** | AI Review Automation Settings (Continued) | Auto-Reply Controls & Tone Selection | Negative review auto-reply toggle (1–3 ★) with `GOOGLE REMOVAL PROTECTION` badge; AI Reply Tone segmented control (`Friendly`, `Professional`, `Formal`); Reply Length segmented control. |
| **Screenshot 15** | AI Context & SEO Keywords Configuration | Local SEO injection settings | `Target Keywords` comma-separated input; `Products Offered` input; `Services Offered` input; `Service Areas` input. |
| **Screenshot 16** | Public Landing Page Hero (`businessgroww.com`) | Marketing Landing Page Hero | Large bold typography: `"Turn Happy Customers Into Powerful Google Reviews"`; Blue CTA button (`Get Started ->`); Secondary button (`See How It Works v`); Acrylic standee photo preview. |
| **Screenshot 17** | Visual Automation Builder: Trigger Picker | Pabbly / Make / Zapier-style App Grid | Modal: `"Trigger: When this happens ... 1. Choose Your First Application"`; search bar (`google\|`); App grid with official icons: Google Sheets, Forms, Calendar, Analytics, Blogger, Contacts, Docs, Drive, Lead Form, GMB, Tasks. |
| **Screenshot 18** | Visual Automation Builder: Event Selector | Trigger Event Dropdown for Selected App | Selected App: `Google My Business`; Trigger Event dropdown showing: `New Post`, `New Review`, `New Review Multi Location` with detailed trigger descriptions. |

---

## 2. Core Color Palette & Design Tokens

```css
:root {
  /* Brand Primary & Accents (Observed in Reference Images 2, 6, 9, 13) */
  --color-primary: #7065f0;           /* Hope / Business Groww Purple */
  --color-primary-hover: #5e52e4;     /* Deep Indigo Hover */
  --color-primary-tint: #eff0fe;      /* Ultra-light Purple Accent */
  --color-primary-glow: rgba(112, 101, 240, 0.15);

  /* Status Colors (Observed in Reference Images 2, 7, 9, 14) */
  --color-success: #10b981;           /* Emerald Green (LINKED, VERIFIED, POSITIVE) */
  --color-success-bg: #ecfdf5;        /* Light Emerald Tint */
  --color-warning: #f59e0b;           /* Amber (PAUSED, PENDING, REMOVAL PROTECTION) */
  --color-warning-bg: #fffbeb;        /* Light Amber Tint */
  --color-danger: #ef4444;            /* Rose Red (FAILED, PERMISSION ERROR, EXPIRED) */
  --color-danger-bg: #fef2f2;         /* Light Rose Tint */
  --color-info: #06b6d4;              /* Cyan / Sky Blue (INFO, AUTONOMOUS) */

  /* Neutral Surface Palette */
  --color-bg-body: #f8fafc;           /* Light Slate Background */
  --color-surface-white: #ffffff;     /* Pure White Card Surface */
  --color-border-subtle: #f0f1f8;     /* Subtle Border */
  --color-border-medium: #e2e8f0;     /* Input & Form Border */
  
  /* Text Typography Palette */
  --color-text-title: #0f172a;        /* Slate-900 Heavy Headings */
  --color-text-body: #334155;         /* Slate-700 High-Readability Body */
  --color-text-muted: #64748b;        /* Slate-500 Captions & Subtitles */
  --color-text-disabled: #94a3b8;     /* Slate-400 Inactive Placeholders */
}
```

---

## 3. Typography Hierarchy

The platform strictly uses **Plus Jakarta Sans** with clean system fallbacks:

| Hierarchy Level | Font Size | Weight | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Hero H1** | `32px – 36px` (`text-3xl / 4xl`) | 900 (Black) | `-0.03em` | Public landing page titles, invoice grand totals |
| **Page Title H2** | `20px – 24px` (`text-xl / 2xl`) | 800 (ExtraBold) | `-0.02em` | Main dashboard header titles, module titles |
| **Section Header H3** | `15px – 16px` (`text-base`) | 700 (Bold) | `-0.01em` | Card section titles, modal headers |
| **Subsection / Card Title** | `13px – 14px` (`text-sm`) | 700 (Bold) | `normal` | Sub-card headers, settings group labels |
| **Body Standard** | `13px` (`text-xs / sm`) | 500 (Medium) | `normal` | Table cells, descriptions, form input values |
| **Caption / Subtitle** | `11px – 12px` (`text-[11px] / text-xs`) | 500 (Medium) | `0.01em` | Form helper text, timestamp strings, metadata |
| **Micro Badges & Tags** | `9px – 10px` (`text-[10px]`) | 800 (Black) | `0.05em` | All-caps status indicators (`VERIFIED`, `LINKED`, `ACTIVE`) |

---

## 4. UI Component Specifications

### 4.1 Cards & Containers (`.fluent-card`)
- **Border Radius:** `1.25rem` (20px) — consistent across all cards.
- **Border:** `1px solid #f0f1f8`.
- **Background:** `#ffffff` (Pure White).
- **Shadow:** `0 8px 24px -4px rgba(17, 38, 146, 0.04)`.
- **Hover Transition:** `transform 0.15s ease, box-shadow 0.15s ease`. Hover elevation: `0 12px 30px -4px rgba(112, 101, 240, 0.12)`.
- **Padding:** `20px` (`p-5`) for main dashboard cards; `16px` (`p-4`) for compact metric cards.

### 4.2 Buttons & Controls
- **Primary Action Button:**
  - Height: `42px` (Standard) or `36px` (Compact).
  - Background: Linear gradient `linear-gradient(135deg, #7065f0 0%, #5e52e4 100%)`.
  - Color: `#ffffff` (Pure White).
  - Border Radius: `12px` (`rounded-xl`).
  - Font: `13px`, 700 (Bold).
  - Shadow: `0 4px 14px 0 rgba(112, 101, 240, 0.3)`.
- **Secondary / Ghost Button:**
  - Background: `#ffffff`.
  - Border: `1px solid #e2e8f0`.
  - Color: `#334155` (Slate-700).
  - Hover: Background `#f8fafc`.
- **Pill Status Badges:**
  - Padding: `3px 10px`.
  - Border Radius: `9999px` (`rounded-full`) or `8px` (`rounded-lg`).
  - Typography: `10px`, 800 (Black), Uppercase.
  - Variants:
    * `Green`: Background `#ecfdf5`, Text `#065f46`, Border `#a7f3d0`.
    * `Amber`: Background `#fffbeb`, Text `#92400e`, Border `#fde68a`.
    * `Purple`: Background `#eff0fe`, Text `#4338ca`, Border `#c7d2fe`.

### 4.3 Form Inputs & Select Controls
- **Height:** `42px`.
- **Border Radius:** `12px` (`rounded-xl`).
- **Border:** `1px solid #e2e8f0`.
- **Background:** `#f8fafc` (Slate-50) default, transitioning to `#ffffff` on focus.
- **Focus Ring:** `border-color: #7065f0`, `box-shadow: 0 0 0 3px rgba(112, 101, 240, 0.12)`.
- **Label:** `12px`, 700 (Bold), text `#334155`, margin-bottom `6px`.

### 4.4 Tables & Data Grids
- **Header:** Height `40px`, background `#f8fafc`, text uppercase `11px`, font 700, tracking `0.05em`, color `#64748b`.
- **Row:** Height `56px`, padding `12px 16px`, border-bottom `1px solid #f1f5f9`.
- **Hover:** Background `#f8fafc / 70%`.
- **Pagination:** Bottom right, clean page numbers with active purple pill.

### 4.5 Visual Automation Builder Nodes (Reference Images 17 & 18)
- **App Selection Grid:**
  - 3 to 4 column card grid on desktop, 2 column on tablet.
  - Card: White background, 16px radius, border `1px solid #e2e8f0`, hover border `#7065f0`.
  - Center: Official app icon (36px x 36px) with clean app name below (`12px`, Bold).
- **Trigger Event Picker Modal:**
  - Header: Pill with app icon and label `"Trigger: When this happens..."`.
  - Event Selector Card: Clean bordered container with event title (`13px`, Bold) and subtitle description (`11px`, Slate-500).

---

## 5. Responsive Layout Breakpoints

| Breakpoint | Viewport Width | Navigation Behavior | Card Grid Behavior |
| :--- | :--- | :--- | :--- |
| **Mobile (`< 640px`)** | Small Phones (iPhone, Android) | Sidebar collapses into slide-out backdrop drawer; header displays hamburger menu. | 1 column stacked cards; horizontal overflow hidden; table scrolls with sticky columns. |
| **Tablet (`640px – 1024px`)** | iPad, Android Tablets | Compact collapsible icon sidebar; topbar keeps unit switcher and user avatar. | 2 column grid for metric cards; charts scale to full width. |
| **Laptop / Desktop (`> 1024px`)** | MacBooks, Standard Laptops | Full 260px fixed sidebar; topbar with search, unit selector, and quick actions. | 4 column KPI cards; 2 column side-by-side charts and data tables. |
| **Ultra-Wide (`> 1440px`)** | 2K / 4K Monitors | Content centered with max-width `1600px`; comfortable reading density. | Full multi-column dashboard without excessive white space stretching. |
