# API image for Render's free 512 MB instance (and Docker Compose locally).
# Node 26 runs the TypeScript files directly (type stripping), so there is no build step.

# Install production dependencies only (no TypeScript, Vitest or oxlint in the image).
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
EXPOSE 8080
# The official image's unprivileged user; never run as root.
USER node
CMD ["node", "src/server.ts"]
