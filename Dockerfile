FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/* && npm install -g pnpm@10.20.0
WORKDIR /app

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY libs/engine/package.json ./libs/engine/
COPY applications/web/package.json ./applications/web/
RUN pnpm install --frozen-lockfile
COPY applications/web/prisma ./applications/web/prisma
RUN pnpm --filter web exec prisma generate
COPY . .
RUN pnpm build

FROM base AS production
COPY --from=build /app/node_modules ./node_modules
WORKDIR /app/applications/web
COPY --from=build /app/applications/web/node_modules ./node_modules
COPY --from=build /app/applications/web/build ./build
COPY --from=build /app/applications/web/prisma ./prisma
COPY applications/web/package.json ./
RUN chown node:node prisma/data
USER node
ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "-c", "pnpm db:migrate && exec ./node_modules/.bin/react-router-serve ./build/server/index.js"]
