# 02. Complete Module Breakdown — KitchenMind

KitchenMind organizes **20 core functional modules** and **15 advanced operational/ML capabilities** across `backend/apps/`, `ml_engine/`, and `frontend/src/features/`.

---

## 1. Core Backend & Domain Modules (20 Django Apps)

| # | Module Name | Django App | Key Capabilities | Primary Roles |
|---|-------------|------------|------------------|---------------|
| 1 | Authentication & Access Control | `apps.accounts` | Registration, JWT login/refresh, password reset, 8 RBAC roles, sessions, profile, login activity log, optional MFA | All roles, Super Admin |
| 2 | Restaurant & Branch Management | `apps.restaurants`, `apps.branches` | Restaurant registration, multi-branch setup, kitchen zones/stations, operating hours, food categories, branch settings | Owner, Manager, Super Admin |
| 3 | Smart Menu Management | `apps.menu` | Menu items, availability toggles, prep time, selling price, dish tags, substitution rules, menu profitability flags | Manager, Head Chef |
| 4 | Recipe & Costing Base | `apps.recipes` | Versioned recipes, ingredient line items, standard quantities/units, yield factor, recipe scaling | Head Chef, Manager |
| 5 | Intelligent Inventory Management | `apps.inventory` | Stock-in/out/adjustment, unit conversions, min/max thresholds, inventory valuation, immutable transaction ledger | Inventory Manager, Chef |
| 6 | Ingredient Intelligence Engine | `apps.ingredients` | Master ingredient catalog, consumption analysis, requirement calculation, overstock/understock detection, seasonality | Inventory Manager, Analyst |
| 7 | AI Food Demand Forecasting | `apps.forecasting` | Dish & order forecasting (Linear, RF, XGBoost, SARIMAX/ETS), confidence intervals, MAE/RMSE comparisons | Manager, Chef, Analyst |
| 8 | Smart Kitchen Preparation Planner | `apps.preparation` | Daily prep plans, dish/ingredient quantities, station allocation, priority queues, shortage/excess warnings | Head Chef, Kitchen Staff |
| 9 | Food Waste Prediction & Tracking | `apps.waste_prediction` | Measured waste log (ingredient + prepared) vs ML predicted waste, financial loss, waste prevention tips | Head Chef, Inventory, Analyst |
| 10 | Freshness & Expiry Intelligence | `apps.freshness` | Batch expiry dates, storage temperature/humidity logs, FEFO recommendations, expiry-risk classification, spoilage log | Inventory Manager, Kitchen Staff |
| 11 | Smart Purchasing & Procurement | `apps.procurement` | Purchase requests, approval workflow, PO lifecycle, ML reorder quantity & ROP calculation, lead-time safety stock | Purchase Manager, Manager |
| 12 | Supplier Intelligence | `apps.suppliers` | Supplier profiles, delivery logs, delay tracking, historical pricing, verified ratings vs calculated reliability score | Purchase Manager, Owner |
| 13 | Kitchen Workflow Management | `apps.kitchen` | Kitchen Display (KDS), order prep states, cooking stations, timer/delay alerts, chef task assignment | Head Chef, Kitchen Staff |
| 14 | Recipe Cost Intelligence | `apps.costing` | Ingredient cost rollups, cost per serving, margin calculation, price fluctuation alerts, cost optimization hints | Owner, Manager, Chef |
| 15 | Staff & Workload Management | `apps.staff` | Staff profiles, shift schedules, station assignments, attendance, workload & productivity metrics | Manager, Head Chef |
| 16 | Analytics & Reporting | `apps.analytics` | Cross-domain KPIs, menu optimization matrix, branch comparisons, PDF/CSV/Excel exports | Owner, Manager, Analyst |
| 17 | Smart Notification Engine | `apps.notifications` | In-app alerts for low stock, expiry risk, delays, waste spikes, approvals, forecast refreshes | All roles (role-filtered) |
| 18 | AI Decision Support Assistant | `apps.assistant` | Controlled natural-language Q&A over authorized branch data (no raw SQL) | Owner, Manager, Chef, Analyst |
| 19 | Multi-Branch Intelligence | `apps.branches` + `apps.inventory` | Inter-branch stock transfers, centralized procurement, consolidated comparison | Owner, Super Admin |
| 20 | Audit & System Administration | `apps.audit` | Immutable user/data audit logs, error/job monitoring, system settings, DB backup utilities | Super Admin, Owner |

---

## 2. Advanced Features Mapping (15 Capabilities)

1. **Ingredient substitution recommendation** -> `apps.menu` + `apps.ingredients` (substitution graph + stock check)
2. **Recipe quantity scaling** -> `apps.recipes.services.scale_recipe()`
3. **Kitchen bottleneck detection** -> `apps.kitchen` + `ml_engine` (station queue & prep duration anomaly)
4. **Intelligent stock transfer between branches** -> `apps.inventory` + `apps.branches` (surplus/deficit matcher)
5. **Automated daily preparation reports** -> `apps.preparation` + `apps.analytics` (scheduled Celery + PDF/CSV)
6. **Demand anomaly detection** -> `apps.forecasting` + `ml_engine` (residual z-score & spike alerts)
7. **Inventory discrepancy detection** -> `apps.inventory` (theoretical recipe usage vs physical stock count)
8. **Food waste cost optimization** -> `apps.waste_prediction` + `apps.costing`
9. **Kitchen productivity scoring** -> `apps.staff` + `apps.kitchen`
10. **Recipe ingredient dependency analysis** -> `apps.recipes` + `apps.ingredients` (blast radius of stockout)
11. **Supplier delivery risk alerts** -> `apps.suppliers` + `apps.notifications`
12. **Historical forecast comparison** -> `apps.forecasting` (predicted vs actual backtest timeline)
13. **Ingredient price anomaly detection** -> `apps.suppliers` + `apps.costing`
14. **Kitchen capacity planning** -> `apps.preparation` + `apps.staff`
15. **What-if demand simulation** -> `apps.forecasting` + `apps.ingredients` (simulate +X% covers/promo impact)

---

## 3. Shared Backend Infrastructure (`backend/common/`)

- `permissions.py` — Role matrix & branch membership guards
- `pagination.py` — Standard paginated response envelopes
- `exceptions.py` — Consistent structured API error format (`code`, `message`, `details`)
- `mixins.py` — `BranchScopedViewSetMixin`, `TimestampedModel`, `UUIDModel`
- `units.py` — Deterministic unit conversion registry (`g`/`kg`, `ml`/`l`, `pcs`, `tbsp`, `cup`)
