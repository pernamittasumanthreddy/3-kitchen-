# 04. Seven-Member Development Responsibility Plan

To mirror real-world collaborative software engineering, KitchenMind's 20+ modules, ML engine, frontend pages, and infrastructure are cleanly partitioned across 7 owners with non-overlapping primary domains and mandatory cross-review boundaries.

---

## 1. Team Ownership Matrix

| Member | Role Title | Primary Modules & Directories | Dedicated Branches | Cross-Reviews |
|--------|------------|-------------------------------|--------------------|---------------|
| **Member 1** | Frontend & UI/UX Lead | `frontend/src/` (Design system, Landing, Auth UI, 20 Dashboards, Recharts, Responsive layouts) | `feature/frontend-shell`, `feature/dashboards-*`, `feature/ui-charts` | Member 2, Member 6 |
| **Member 2** | Auth & Restaurant Backend Lead | `backend/config/`, `apps/accounts`, `apps/restaurants`, `apps/branches`, `apps/staff`, `apps/audit` | `feature/authentication`, `feature/restaurant-management`, `feature/multi-branch`, `feature/audit` | Member 1, Member 3 |
| **Member 3** | Inventory & Ingredient Intelligence Lead | `apps/inventory`, `apps/ingredients`, `apps/freshness`, `apps/menu`, `apps/recipes` | `feature/inventory`, `feature/ingredient-intelligence`, `feature/expiry-intelligence`, `feature/menu-optimization` | Member 4, Member 5 |
| **Member 4** | ML & Forecasting Lead | `ml_engine/`, `apps/forecasting`, `apps/waste_prediction`, `apps/assistant` | `feature/demand-forecasting`, `feature/food-waste-prediction`, `feature/ml-engine`, `feature/ai-assistant` | Member 3, Member 6 |
| **Member 5** | Kitchen Ops & Procurement Lead | `apps/kitchen`, `apps/preparation`, `apps/procurement`, `apps/suppliers`, `apps/costing`, `apps/notifications` | `feature/kitchen-workflow`, `feature/procurement`, `feature/supplier-intelligence`, `feature/recipe-costing`, `feature/notifications` | Member 2, Member 3 |
| **Member 6** | Database, Analytics & Integration Lead | PostgreSQL migrations/indexes, `apps/analytics` (PDF/CSV/Excel exports), Redis/Celery integration | `feature/database-schema`, `feature/analytics`, `feature/exports` | Member 4, Member 5 |
| **Member 7** | Testing, DevOps & Documentation Lead | `tests/`, Playwright E2E, `infrastructure/`, `.github/workflows/`, `documentation/` | `feature/testing`, `feature/ci-cd`, `feature/documentation` | All PRs (CI & QA gate) |

---

## 2. Interface & Handoff Contracts

1. **API Contract First:** Backend owners (Members 2–6) publish OpenAPI schemas via `drf-spectacular` before Member 1 integrates each page.
2. **ML Service Contract:** Member 4 exposes deterministic Python service functions in `ml_engine/inference/` returning typed dataclasses/dicts with `model_version`, `predictions`, `confidence_bounds`, and `metrics`; Members 3 and 5 consume them without touching model internals.
3. **Database Migration Gate:** Member 6 reviews all Django migrations affecting foreign keys, indexes, or financial/quantity precision before merge.
4. **Quality Gate:** Member 7 maintains Ruff linting, Pytest coverage thresholds, React Testing Library checks, and Playwright smoke tests on every PR.
