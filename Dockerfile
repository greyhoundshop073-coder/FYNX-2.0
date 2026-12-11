FROM node:26-alpine

RUN echo "os-refresh 2026-12-07" && apk upgrade --no-cache

ENV NODE_ENV=production
WORKDIR /app

COPY --chown=node:node . .

ENV PORT=3000
EXPOSE 3000

USER node

CMD ["node", "server.mjs"]
