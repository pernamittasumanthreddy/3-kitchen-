# 01. Technical Architecture — KitchenMind

**Platform:** KitchenMind – Predictive Kitchen & Ingredient Intelligence Platform  
**Status:** Baseline Architecture Approved for Phase 1 Initialization

---

## 1. Architectural Overview

KitchenMind is a multi-tenant, multi-branch restaurant kitchen operations and predictive analytics platform. It is structured as a modular monolith backend (Django + DRF), an isolated Python ML engine (`ml_engine/`), a typed React + Vite single-page frontend (`frontend/`), and PostgreSQL + Redis for persistence, caching, and background execution.

```mermaid
flowchart TB
    subgraph Client["Frontend (React 19 + TypeScript + Vite)"]
        UI["20 Operational & Analytics Pages"]
        Store["Redux Toolkit + Typed API Services"]
        Charts["Recharts Visualizations"]
    end

    subgraph API["Backend API Layer (Django 6.1 + DRF)"]
        Auth["JWT Auth + RBAC + Branch Isolation"]
        Apps["20 Modular Domain Apps"]
        Query["Controlled Analytics & Assistant Query Layer"]
        WS["Django Channels (Optional Real-Time KDS)"]
    end

    subgraph ML["ML Engine (ml_engine/)"]
        Data["Synthetic & CSV Dataset Pipeline"]
        Features["Time-Aware Feature Engineering"]
        Models["15 Versioned ML Models (sklearn / XGBoost)"]
        Registry["Joblib Artifact Store & Eval Metrics"]
    end

    subgraph Infra["Data & Async Infrastructure"]
        PG[("PostgreSQL 16 (Normalized Multi-Branch Schema)")]
        Redis[("Redis (Cache + Celery Broker)")]
        Celery["Celery Workers & Beat Scheduler"]
    end

    UI --> Store --> Auth --> Apps
    Apps --> PG
    Apps --> Redis
    Apps --> Query --> PG
    Apps --> Models
    Celery --> Models
    Celery --> PG
    Models --> Registry
```

---

## 2. Layer Responsibilities

### 2.1 Presentation Layer (`frontend/`)
- **Stack:** React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, React Router, Recharts, Framer Motion.
- **Design System:** Warm, culinary-editorial interface using off-white/stone surfaces (`#FAF8F4`, `#F2EFE9`), deep charcoal ink (`#222420`), sage green (`#4B6B53`), terracotta (`#C25E40`), and warm ochre (`#C48A3A`). **No blue-dominant styling** anywhere in theme tokens, charts, badges, or illustrations.
- **State & Networking:** Centralized `apiClient` handling JWT access/refresh rotation, active branch context (`X-Branch-ID` header), normalized error parsing, and typed request/response contracts.

### 2.2 Application & API Layer (`backend/`)
- **Framework:** Python 3.12+, Django, Django REST Framework, `djangorestframework-simplejwt`, `django-filter`, `drf-spectacular` (OpenAPI 3.0 schema & docs).
- **Domain Separation:** 20 dedicated Django apps under `backend/apps/`, each owning its models, serializers, services (business logic), permissions, views, and tests.
- **Service Layer Pattern:** Fat business logic lives in `services.py` inside each app, keeping serializers/views thin and enabling direct reuse from Celery tasks and CLI/management commands.
- **Multi-Tenant & Branch Isolation:** Every branch-scoped record carries `restaurant_id` and `branch_id`. Custom DRF permission classes and queryset mixins enforce that users only read/mutate branches assigned to them (unless `SUPER_ADMIN` or `RESTAURANT_OWNER` across owned branches).

### 2.3 Machine Learning Layer (`ml_engine/`)
- **Isolation:** Self-contained Python package with clean service interfaces consumed by `apps/forecasting`, `apps/waste_prediction`, `apps/freshness`, `apps/procurement`, and `apps/kitchen`.
- **Pipeline Guarantees:**
  - Time-aware train/validation/test splits (`TimeSeriesSplit` / chronological cutoff) to eliminate future-data leakage.
  - Strictly versioned artifacts saved via `joblib` alongside JSON evaluation metrics (`MAE`, `RMSE`, `MAPE`, `R2`, `F1`, `ROC-AUC`, `Silhouette`).
  - Distinct tracking of **measured actuals** vs **predicted outputs** in separate tables (`waste_records` vs `forecast_records` / `prediction_history`).
  - Realistic, clearly labelled synthetic restaurant dataset generator (`ml_engine/datasets/synthetic_generator.py`) + validated CSV historical importer.

### 2.4 Data & Async Layer
- **Primary Database:** PostgreSQL with normalized schema, foreign-key integrity, `CHECK` constraints (non-negative stock/quantities), composite indexes, and `transaction.atomic()` wrappers around all inventory and order mutations.
- **Local Development Note:** In environments without a running PostgreSQL service (detected during workspace inspection), configuration uses `DATABASE_URL` / `DB_ENGINE` environment settings so production targets PostgreSQL (`psycopg2`) while local test verification can run cleanly when PostgreSQL is unavailable.
- **Caching & Async:** Redis + Celery for scheduled demand retraining, daily prep plan generation, expiry risk scans, and PDF/Excel report generation, with synchronous fallback in `CELERY_TASK_ALWAYS_EAGER=True` mode for local/CI runs without Redis.

---

## 3. Security & Reliability Architecture

1. **Authentication:** Short-lived JWT access tokens (15m) + rotating refresh tokens (7d) + `UserLoginActivity` audit trail + optional TOTP MFA extension.
2. **Authorization:** 8 explicit RBAC roles (`SUPER_ADMIN`, `RESTAURANT_OWNER`, `RESTAURANT_MANAGER`, `HEAD_CHEF`, `KITCHEN_STAFF`, `INVENTORY_MANAGER`, `PURCHASE_MANAGER`, `ANALYST`) enforced at endpoint, object, and branch levels.
3. **Controlled AI Decision Support:** `apps/assistant` routes natural-language operational questions through an intent classifier and parameterized, role-scoped analytical query builders—never raw/unrestricted SQL execution.
4. **Transactional Safety:** Inventory stock-in, stock-out, batch FEFO consumption, and stock transfers execute inside database transactions with `select_for_update()` row locking.
