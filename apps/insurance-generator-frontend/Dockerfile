FROM node:20-alpine

WORKDIR /repo

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/insurance-generator-frontend/package.json apps/insurance-generator-frontend/package.json
COPY apps/insurance-generator-backend/package.json apps/insurance-generator-backend/package.json

RUN pnpm install --frozen-lockfile

COPY apps/insurance-generator-frontend apps/insurance-generator-frontend

WORKDIR /repo/apps/insurance-generator-frontend

EXPOSE 5173

CMD ["pnpm", "dev", "--host", "0.0.0.0", "--port", "5173"]
