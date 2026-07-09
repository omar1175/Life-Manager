FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json tsconfig.base.json ./
COPY apps/backend/package*.json ./apps/backend/
COPY packages/shared-types/package*.json ./packages/shared-types/
COPY packages/api-client/package*.json ./packages/api-client/

RUN npm ci

COPY . .

RUN npm run build -w packages/shared-types && \
    npm run build -w packages/api-client && \
    npm run build -w apps/backend

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app /app

EXPOSE 4000

ENV NODE_ENV=production

CMD ["node", "apps/backend/dist/server.js"]
