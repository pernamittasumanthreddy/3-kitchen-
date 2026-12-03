# KitchenMind – Predictive Kitchen & Ingredient Intelligence Platform

KitchenMind is a multi-branch restaurant kitchen operations and predictive analytics platform built with **React + TypeScript + Vite**, **Django + Django REST Framework**, **PostgreSQL**, **Redis + Celery**, and a modular **Python ML Engine** (`scikit-learn`, `xgboost`, `pandas`, `numpy`).

---

## Core Capabilities

- **Authentication & RBAC:** JWT authentication, session tracking, login audit logs, password reset, and 8 granular restaurant roles (`SUPER_ADMIN` through `ANALYST`).
- **Restaurant & Menu Operations:** Multi-branch configuration, cooking stations, versioned recipes, unit conversions, and ingredient substitution mapping.
- **Inventory & Freshness Intelligence:** Batch-level stock tracking, FEFO (First-Expiry-First-Out) consumption, storage condition monitoring, and expiry-risk alerts.
- **Machine Learning Forecasting:** Time-aware forecasting for dish demand, ingredient consumption, food waste, reorder quantities, supplier reliability, and kitchen delays.
- **Procurement, Kitchen KDS & Analytics:** Preparation planning, purchase approvals, supplier scoring, recipe costing, role-scoped decision assistant, and PDF/CSV/Excel exports.

---

## Project Structure

```text
KitchenMind/
├── frontend/          # React + TypeScript + Vite + Tailwind (Warm editorial non-blue theme)
├── backend/           # Django + DRF modular monolith (apps/ + common/)
├── ml_engine/         # Datasets, feature engineering, training, evaluation, inference
├── infrastructure/    # Dockerfiles, PostgreSQL init scripts, monitoring
├── documentation/     # Architecture, DB schema, ML design, roadmap, tracking
└── .github/           # GitHub Actions CI & PR templates
```

---

## Quick Start (Local Development)

### 1. Backend
```bash
cd backend
cp .env.example .env
python manage.py migrate
python manage.py seed_roles --demo-users
python manage.py runserver 8000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Tests & Linting
```bash
# Backend
cd backend
ruff check .
pytest

# Frontend
cd frontend
npm run typecheck
npm test
npm run build
```

---

## Documentation Index

- [01. Technical Architecture](documentation/architecture/01-technical-architecture.md)
- [02. Module Breakdown](documentation/architecture/02-module-breakdown.md)
- [03. PostgreSQL Schema](documentation/database/03-postgresql-schema.md)
- [04. Seven-Member Team Plan](documentation/04-team-responsibility-plan.md)
- [05. GitHub Branch & PR Strategy](documentation/05-github-branch-and-pr-strategy.md)
- [06. Development Roadmap](documentation/06-development-roadmap.md)
- [07. Dependencies & Risks](documentation/07-dependencies-and-risks.md)
- [08. ML Datasets & Evaluation](documentation/ml/08-ml-datasets-features-evaluation.md)
- [09. Frontend Page Structure](documentation/09-frontend-page-structure.md)
- [10. Development Tracking](documentation/10-development-tracking.md)
