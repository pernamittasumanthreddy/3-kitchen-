# 07. Dependencies & Potential Technical Risks

## 1. Observed Environment & External Dependencies

From inspecting `c:\Users\BABI\Desktop\3-12-2026` and the host toolchain on `2026-12-03`:
- **Available locally:** Python `3.12.10` (`Django 6.1`, `DRF 3.18.0`, `djangorestframework_simplejwt 5.5.1`, `psycopg2-binary 2.9.13`, `pandas 3.0.5`, `numpy 2.5.2`, `scikit-learn 1.9.0`, `xgboost 3.4.1`, `pytest 9.1.1`, `pytest-django 4.14.0`, `ruff 0.16.4`, `openpyxl 3.1.5`, `reportlab 5.0.1`), Node.js `v24.18.0`, npm `11.16.0`, Git `2.55.0`, GitHub CLI (`gh`).
- **Unavailable / Not Running Locally:**
  - PostgreSQL (`psql` not installed; `C:\Program Files\PostgreSQL` absent).
  - Docker (`docker` not installed).
  - Redis service not verified running locally.
  - GitHub CLI (`gh auth status`) is not logged in, and no remote repository is attached yet.

---

## 2. Technical Risks & Mitigations

| ID | Risk | Severity | Impact | Concrete Mitigation |
|----|------|----------|--------|---------------------|
| **R1** | **No local PostgreSQL or Docker daemon** | High | Cannot execute live `psql` queries or container startup locally until Postgres/Docker is installed or a remote Postgres URL is provided. | Configure Django for PostgreSQL (`psycopg2`) via `DATABASE_URL` / `DB_ENGINE=postgresql` as the primary backend, ship full PostgreSQL DDL + `docker-compose.yml`, and provide an explicit local-dev SQLite fallback (`DB_ENGINE=sqlite`) for running migrations and `pytest` locally while transparently reporting which DB engine executed tests. |
| **R2** | **No authenticated GitHub remote (`gh` logged out)** | Medium | Remote PRs and GitHub Actions workflows cannot be triggered until a remote repository is connected. | Maintain strict local Git branching (`main`, `develop`, `feature/*`) and commit hygiene, author `.github/workflows/ci.yml` + PR templates, and report `0` remote PRs until a GitHub remote is linked. |
| **R3** | **Django 6.1 ecosystem compatibility** | Medium | The local Python environment has `Django 6.1` installed; some older third-party packages (e.g. `channels`, `celery`, `django-celery-beat`) may have version constraints or missing wheels. | Pin tested versions, verify `python manage.py check` before adding third-party apps, and isolate async/WS wrappers behind clean interfaces with synchronous test/dev fallback. |
| **R4** | **ML future-data leakage** | High | Random train/test splits on time-series restaurant orders inflate accuracy artificially and fail in production. | Enforce chronological cutoff splits (`train <= T_split < test`) and rolling-origin cross-validation across all forecasting/waste models; add an automated unit test asserting `max(train_date) < min(test_date)`. |
| **R5** | **Inventory concurrency & negative stock corruption** | High | Concurrent orders or failed stock deductions could leave negative or mismatched batch balances. | Wrap every stock mutation in `transaction.atomic()`, acquire `select_for_update()` on affected batches, enforce DB `CHECK` constraints (`remaining_quantity >= 0`), and test rollback on mid-transaction failure. |
| **R6** | **Multi-branch data leakage (tenant isolation)** | High | A branch manager or kitchen user reading/modifying another branch's orders, stock, or waste records. | Enforce `BranchAccessPermission` + queryset filtering on `branch_id` across every viewset, and add dedicated cross-branch unauthorized access tests. |
| **R7** | **AI Decision Assistant unsafe query execution** | High | Passing user text to raw SQL introduces SQL injection and RBAC bypass risk. | Disallow arbitrary SQL generation; implement an explicit intent router mapped to parameterized Django ORM analytical services scoped by the user's `branch_id` and role permissions. |
| **R8** | **UI drifting into generic blue AI-template aesthetic** | Low | Fails explicit design requirement ("dont use blue color in the ui... human made project"). | Lock Tailwind CSS variables to warm stone/linen (`#FAF8F4`), deep charcoal (`#222420`), sage green (`#4B6B53`), terracotta (`#C25E40`), and amber/ochre (`#C48A3A`); enforce editorial typography and asymmetric domain-first layouts. |
