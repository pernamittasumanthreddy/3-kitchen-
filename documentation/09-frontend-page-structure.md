# 09. Frontend Page Structure & Design System — KitchenMind

## 1. Visual Design Direction (Human-Crafted, Non-Blue Editorial Palette)

KitchenMind avoids generic blue/purple AI SaaS templates. Its interface draws from modern culinary ledgers, butcher-block/linen warmth, and calm botanical tones:

- **Backgrounds (Surfaces):**
  - Primary Canvas: `#FAF8F4` (Warm Linen / Off-White)
  - Card / Panel Surface: `#FFFFFF` with crisp `#E5DFD3` warm stone borders
  - Subtle Muted Surface: `#F2EDE4` (Sandstone)
- **Typography & Ink:**
  - Primary Ink: `#222420` (Deep Charcoal Espresso)
  - Secondary Ink: `#5A5D54` (Muted Olive Charcoal)
  - Font Pairing: `Plus Jakarta Sans` / `Inter` for clean operational UI, `Fraunces` or `Georgia` serif accents on Landing headings, `JetBrains Mono` for SKU codes, weights, currency, and timestamps.
- **Brand & Semantic Accents (Zero Blue):**
  - Primary Brand Accent: `#4B6B53` (Sage / Herb Green) — primary actions, active navigation, healthy stock
  - Secondary Accent: `#C25E40` (Terracotta / Clay) — warnings, waste highlights, priority kitchen cues
  - Tertiary Accent: `#C48A3A` (Warm Ochre / Saffron) — approaching expiry, pending approvals
  - Critical / Spoilage Alert: `#9E3329` (Deep Crimson Rust)
  - Chart Palette: Sage `#4B6B53`, Terracotta `#C25E40`, Ochre `#C48A3A`, Moss `#7A9478`, Espresso `#3F3D36`, Clay Rose `#D98A6C`.

---

## 2. Complete 20-Page Route Architecture

| # | Page Name | Route | Primary Roles | Backend Endpoints Consumed |
|---|-----------|-------|---------------|----------------------------|
| 1 | **Landing Page** | `/` | Public | Public health & platform capability summary |
| 2 | **Login Page** | `/login` | Public | `POST /api/v1/auth/login/`, `POST /api/v1/auth/password-reset/` |
| 3 | **Registration Page** | `/register` | Public | `POST /api/v1/auth/register/` |
| 4 | **Admin Dashboard** | `/admin` | Super Admin, Owner | `/api/v1/audit/overview/`, `/api/v1/accounts/users/`, `/api/v1/branches/` |
| 5 | **Restaurant Dashboard** | `/dashboard` | Owner, Manager | `/api/v1/analytics/overview/`, `/api/v1/branches/comparison/` |
| 6 | **Kitchen Dashboard (KDS)** | `/kitchen` | Head Chef, Kitchen Staff | `/api/v1/kitchen/tasks/`, `/api/v1/kitchen/orders/` |
| 7 | **Inventory Dashboard** | `/inventory` | Inventory Mgr, Manager | `/api/v1/inventory/batches/`, `/api/v1/inventory/transactions/` |
| 8 | **Ingredient Intelligence** | `/ingredients` | Inventory Mgr, Analyst | `/api/v1/ingredients/intelligence/`, `/api/v1/freshness/expiry-risks/` |
| 9 | **Demand Forecast Dashboard** | `/forecasts` | Manager, Chef, Analyst | `/api/v1/forecasting/dish-demand/`, `/api/v1/forecasting/what-if/` |
| 10 | **Food Waste Dashboard** | `/waste` | Chef, Inventory, Analyst | `/api/v1/waste/records/`, `/api/v1/waste/predictions/` |
| 11 | **Preparation Planner** | `/preparation` | Head Chef, Kitchen Staff | `/api/v1/preparation/plans/`, `/api/v1/preparation/generate/` |
| 12 | **Menu Management** | `/menu` | Manager, Head Chef | `/api/v1/menu/items/`, `/api/v1/menu/optimization/` |
| 13 | **Recipe Management** | `/recipes` | Head Chef, Manager | `/api/v1/recipes/`, `/api/v1/costing/recipes/` |
| 14 | **Purchase Management** | `/purchases` | Purchase Mgr, Manager | `/api/v1/procurement/requests/`, `/api/v1/procurement/orders/` |
| 15 | **Supplier Dashboard** | `/suppliers` | Purchase Mgr, Owner | `/api/v1/suppliers/`, `/api/v1/suppliers/deliveries/` |
| 16 | **Staff Management** | `/staff` | Manager, Head Chef | `/api/v1/staff/schedules/`, `/api/v1/staff/workload/` |
| 17 | **Analytics Dashboard** | `/analytics` | Owner, Manager, Analyst | `/api/v1/analytics/kpis/`, `/api/v1/assistant/ask/` |
| 18 | **Reports** | `/reports` | Owner, Manager, Analyst | `/api/v1/analytics/exports/?format=pdf|csv|xlsx` |
| 19 | **Notifications** | `/notifications` | All Authenticated | `/api/v1/notifications/` |
| 20 | **System Settings** | `/settings` | All (Role-scoped) | `/api/v1/accounts/profile/`, `/api/v1/restaurants/settings/` |

---

## 3. Navigation & Layout Shell
- **Public Shell:** Clean editorial header, feature overview, interactive workflow breakdown (no blue gradients or generic hero blobs), direct Login/Register CTAs.
- **App Shell (`AppLayout`):** Left compact rail sidebar (`240px`, collapsible on mobile) grouped into *Operations* (Dashboard, Kitchen, Prep Planner, Inventory), *Intelligence* (Ingredients, Demand Forecast, Food Waste, Analytics, AI Assistant), *Catalog & Supply* (Menu, Recipes, Purchases, Suppliers), and *Admin* (Staff, Reports, Notifications, Settings).
- **Top Bar:** Active Restaurant & Branch selector, quick notification drawer trigger, and current user role badge.
