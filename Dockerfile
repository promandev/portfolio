# The site as a self-contained Node server. The build prerenders the pages from the database,
# so DATABASE_URL has to reach a seeded database while the image is built.

FROM node:26.15.0-slim AS build
RUN npm install --global pnpm@12.29.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile

ARG DATABASE_URL
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1 \
    TURBO_TELEMETRY_DISABLED=1
RUN pnpm exec turbo run build --filter=@portfolio/web

FROM node:26.15.0-slim AS run
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
WORKDIR /repo
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
