# Contributing to KitchenMind

## Branching Workflow
1. Branch off `develop` using `feature/<module-name>`, `fix/<issue>`, `test/<scope>`, or `docs/<topic>`.
2. Keep commits focused and follow Conventional Commits (`feat:`, `fix:`, `test:`, `refactor:`, `perf:`, `docs:`, `chore:`).
3. Ensure backend (`ruff check .`, `pytest`) and frontend (`npm run typecheck`, `npm test`, `npm run build`) pass before opening a pull request.
4. Fill out all sections of `.github/PULL_REQUEST_TEMPLATE/pull_request_template.md`.

## Engineering Rules
- Never fabricate test results, ML metrics, or dashboard numbers.
- Keep measured actuals strictly separated from ML predictions.
- Enforce branch-level authorization on every API endpoint.
- Maintain the warm, non-blue culinary editorial design system across all frontend views.
