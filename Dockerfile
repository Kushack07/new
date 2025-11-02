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
# Build Next.js standalone output
RUN npm run build

# Runtime stage
FROM node:18-alpine AS runner
ENV NODE_ENV=production
ENV PORT=8080
WORKDIR /app
# Copy Next.js standalone server and static assets
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# For safety if Next needs package.json at runtime (analytics, etc.)
COPY --from=builder /app/package.json ./package.json
EXPOSE 8080
# Next.js standalone outputs server.js at project root in standalone folder
CMD ["node", "server.js"]
