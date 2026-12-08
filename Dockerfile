# FYNX isolated Phase 0 POC backend (experiments/poc/backend).
# The application is a NestJS service whose compiled entrypoint is dist/main.js
# and whose default port is 4100 (PORT overrides it).
FROM node:22-alpine AS build
# The date keys the build cache so this layer installs today's OS fixes; AppJet keeps it current on deploy.
RUN echo "os-refresh 2026-12-07" && apk upgrade --no-cache
WORKDIR /app
# Install from the lockfile only, so the build is reproducible.
COPY experiments/poc/backend/package.json experiments/poc/backend/package-lock.json ./
RUN npm ci
COPY experiments/poc/backend/ ./
# Build needs dev dependencies; they are pruned before the runtime copy below.
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
RUN echo "os-refresh 2026-12-07" && apk upgrade --no-cache
WORKDIR /app
COPY --from=build /app ./
# POC_MODE=true is mandatory: the service refuses to start otherwise.
# The container must be reachable on 0.0.0.0, which the code allows only with the
# explicit POC_ALLOW_REMOTE_BIND acknowledgement. Override any of these in Settings.
ENV PORT=4100 \
    POC_MODE=true \
    POC_BIND_HOST=0.0.0.0 \
    POC_ALLOW_REMOTE_BIND=true \
    HOME=/home/appjet
EXPOSE 4100
RUN mkdir -p /home/appjet && chown -R 10001:10001 /app /home/appjet
USER 10001:10001
CMD ["node", "dist/main.js"]
