# ── Stage 1: Build client ─────────────────────────────────────
FROM node:20-slim AS builder

WORKDIR /app

# Install client deps and build
COPY client/package.json client/package-lock.json* client/
RUN cd client && npm install

COPY client/ client/
RUN cd client && npm run build

# ── Stage 2: Production ──────────────────────────────────────
FROM node:20-slim

# Chromium dependencies for Puppeteer
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

# Tell Puppeteer to use system Chromium instead of downloading its own
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Install server deps
COPY server/package.json server/package-lock.json* server/
RUN cd server && npm install --omit=dev

# Copy server source
COPY server/ server/

# Copy built client
COPY --from=builder /app/client/dist client/dist

# Data volume for SQLite persistence
VOLUME /app/server/data

EXPOSE 3001

ENV NODE_ENV=production
ENV PORT=3001

# Seed DB (idempotent) then start server
CMD cd server && node src/db/seed.js && node src/index.js
