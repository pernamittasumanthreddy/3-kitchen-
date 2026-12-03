# 05. GitHub Branch and Pull Request Strategy

---

## 1. Branching Model

- **`main`**: Production-ready, tagged releases only (`v0.1.0`, `v0.2.0`, ...). Protected: requires passing CI and review.
- **`develop`**: Integration branch where reviewed module PRs converge before release promotion.
- **Feature Branches (`feature/<module-or-scope>`)**: Branched from `develop` for each discrete module, ML model, or frontend workflow.
- **Fix / Test / Docs Branches**: `fix/<issue>`, `test/<suite>`, `docs/<topic>`, `chore/<infra>`.

### Standard Feature Branches
`feature/authentication`, `feature/restaurant-management`, `feature/inventory`, `feature/ingredient-intelligence`, `feature/demand-forecasting`, `feature/food-waste-prediction`, `feature/expiry-intelligence`, `feature/procurement`, `feature/supplier-intelligence`, `feature/kitchen-workflow`, `feature/recipe-costing`, `feature/menu-optimization`, `feature/analytics`, `feature/notifications`, `feature/ai-assistant`, `feature/multi-branch`, `feature/audit`, `feature/testing`, `feature/documentation`.

---

## 2. Commit Conventions (Conventional Commits)

Every commit represents one logical, working increment:
- `feat: implement JWT login and RBAC role guards`
- `fix: enforce atomic row locking on FEFO batch deduction`
- `test: add branch isolation tests for inventory API`
- `refactor: extract unit conversion helper to common.units`
- `perf: add composite index on waste_records (branch_id, waste_date)`
- `docs: document PostgreSQL schema and ER relationships`
- `chore: configure ruff, pre-commit, and GitHub Actions CI`

---

## 3. Pull Request Standard & Workflow

1. **Target Scale:** 100+ meaningful commits and 100 genuinely distinct PRs across all 9 phases (approx. 5–7 incremental PRs per major module: schema/models, service logic, API endpoints, ML/integration, frontend UI, tests, docs).
2. **Mandatory PR Template (`.github/PULL_REQUEST_TEMPLATE/pull_request_template.md`)**:
   - PR Title & Summary
   - Problem Description
   - Implementation Details & Modules Affected
   - Database Migration Info (`Yes/No` + migration filename)
   - Testing Evidence (exact `pytest` / `vitest` / `playwright` output)
   - Screenshots (for UI changes)
   - Reviewer Checklist (linting, permissions, no hardcoded data, docs updated)
3. **CI Enforcement (`.github/workflows/ci.yml`)**:
   - Backend: `ruff check`, `python manage.py check`, `pytest`
   - Frontend: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
4. **Honesty Rule:** PRs are only reported as opened or merged when executed against an actual GitHub remote via authorized GitHub CLI/UI. When working purely locally without an authenticated GitHub remote, local branches and commits are tracked transparently with `0` fabricated PRs.
