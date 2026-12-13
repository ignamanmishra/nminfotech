# NM INFOTECH AUTOMATION CLOUD — DESIGN SYSTEM SPECIFICATION

> **Source of Truth:** `NM_INFOTECH_PHASE_13_ONWARD_COMPLETE_UX_DASHBOARD_AUTH_BILLING_EMAIL_ROADMAP.md`

## 1. Brand & Color Tokens
- **Primary Purple:** `#7065F0` (`--hope-primary`)
- **Primary Hover:** `#5E52E4` (`--hope-primary-hover`)
- **Primary Tint:** `#EFF0FE` (`--hope-primary-tint`)
- **Primary Glow:** `rgba(112, 101, 240, 0.15)`
- **Neutral Canvas:** `#F8FAFC` (`--hope-body-bg`)
- **Surface:** `#FFFFFF` (`--hope-surface`)
- **Dark Ink:** `#0F172A` (`--hope-dark`)
- **Body Ink:** `#334155` (`--hope-body`)
- **Muted Ink:** `#64748B` (`--hope-muted`)
- **Semantic:** Success `#10B981`, Warning `#F59E0B`, Danger `#EF4444`, Info `#06B6D4`

## 2. Typography Scale (Plus Jakarta Sans)
| Token | Desktop | Mobile | Usage |
|---|---:|---:|---|
| Display XL | 44px / 1.1 | 34px / 1.15 | Public hero |
| H1 | 32px / 1.2 | 26px / 1.25 | Page title |
| H2 | 24px / 1.3 | 21px / 1.3 | Section title |
| H3 | 20px / 1.35 | 18px / 1.35 | Card title |
| H4 | 16px / 1.4 | 16px / 1.4 | Subsection |
| Body large | 16px / 1.55 | 16px / 1.55 | Main text |
| Body | 14px / 1.5 | 14px / 1.5 | Interface text |
| Label | 13px / 1.4 | 13px / 1.4 | Form labels |
| Caption | 12px / 1.4 | 12px / 1.4 | Secondary metadata |
| KPI | 28–34px | 25–30px | Dashboard metric |
| Table | 13–14px | 13px | Table content |

## 3. Layout & Z-Index Tokens
- **Sidebar:** Expanded `256px`, Collapsed `76px`
- **Topbar:** `68px`
- **Main Content Max Width:** `1600px`
- **Page Padding:** `28–32px` desktop, `20px` tablet, `16px` mobile
- **Section Gap:** `24px`; Card padding: `20–24px` desktop, `16px` mobile
- **Controls:** `40–44px` height; compact table controls `>= 36px`
- **Modal Widths:** `420px` (sm), `600px` (md), `840px` (lg), `1100px` (xl)
- **Z-Index Layers:** Sidebar `30`, Topbar `20`, Dropdown/Popover `40`, Modal/Drawer `50`, Command Palette `60`, Toast `70`
- **Motion:** Respect `prefers-reduced-motion: reduce`; no scroll-jacking or layout shifts.
