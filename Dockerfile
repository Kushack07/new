# Multi-stage Dockerfile for Next.js (Cloud Run)
# Build stage
FROM node:18-alpine AS builder
ENV NODE_ENV=production
WORKDIR /app
# Ensure compatibility for some node modules
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
# Build Next.js
RUN npm run build
# Prune dev dependencies for smaller runtime image
RUN npm prune --omit=dev

# Runtime stage: use next start (no standalone required)
FROM node:18-alpine AS runner
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
WORKDIR /app
# Copy necessary runtime files
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
EXPOSE 8080
CMD ["npx", "next", "start", "-p", "8080"]
