# Insurance Generator (Monorepo)

This repo is a **pnpm workspace monorepo** with:

- **Frontend**: React + Vite + TypeScript + Tailwind (`apps/insurance-generator-frontend`)
- **Backend**: FastAPI (`apps/insurance-generator-backend`)
- **Worker stub**: containerized service with `/healthz` (built from the backend image)
- **Infra (Docker Compose)**: Postgres, Redis, and MinIO (S3-compatible)

Legacy job-board/Next.js code has been archived under `archive/job-board-nextjs/`.

## Architecture

```mermaid
flowchart LR
  FE[Frontend\n(Vite + React)] -->|HTTP| API[Backend\n(FastAPI)]
  API --> PG[(Postgres)]
  API --> R[(Redis)]
  API --> S3[(MinIO / S3)]
  W[Worker stub\n(HTTP /healthz)] --> R
  W --> S3
```

## Environment

1. Copy the template:

```bash
cp .env.example .env
```

2. Update values as needed:

- `JWT_SECRET` (required)
- `GEMINI_API_KEY` (optional in scaffold)
- Storage bucket/credentials (`S3_*`, `MINIO_*`)
- Cost guardrails (`COST_USD_SOFT_LIMIT`, `COST_USD_HARD_LIMIT`)

Notes:

- The `.env.example` values are **Docker Compose-friendly** (service names like `postgres`, `redis`, `minio`).
- If you run the backend outside Docker while using Compose for infra, change:
  - `DATABASE_URL` host to `localhost`
  - `REDIS_URL` host to `localhost`
  - `S3_ENDPOINT_URL` host to `http://localhost:9000`

## Local development (pnpm)

Install dependencies:

```bash
pnpm install
```

Run **frontend + backend** together:

```bash
pnpm dev
```

Individual commands:

```bash
pnpm frontend:dev
pnpm backend:dev
```

Frontend tests:

```bash
pnpm frontend:test
```

Backend notes:

- The backend `dev` script uses **uv**: `uv run uvicorn ...`
- Install uv: https://docs.astral.sh/uv/

## Docker Compose

Bring up infra + backend + worker:

```bash
docker compose up --build
```

Optional: also run the frontend container:

```bash
docker compose --profile frontend up --build
```

Health endpoints:

- Backend: http://localhost:8000/healthz
- Worker: http://localhost:8001/healthz

## Workspace layout

```text
.
├── apps/
│   ├── insurance-generator-frontend/
│   └── insurance-generator-backend/
├── archive/
│   └── job-board-nextjs/
├── docker-compose.yml
├── pnpm-workspace.yaml
└── .env.example
```
