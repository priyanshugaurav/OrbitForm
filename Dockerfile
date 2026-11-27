# ==============================================================================
# OrbitForm Multi-Stage Container
# Frontend (React/Vite) + NanoJS C++17 Runtime + MongoDB Atlas Bridge
# ==============================================================================

# --- Stage 1: Compile NanoJS C++17 Binary for Linux ---
FROM debian:bookworm-slim AS nanojs-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    libcurl4-openssl-dev \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /build
COPY backend/nanojs_src .

# Compile optimized static-friendly C++17 NanoJS binary
RUN g++ -std=c++17 -O3 -Iinclude src/*.cpp src/runtime/*.cpp -lcurl -o /build/nanojs

# --- Stage 2: Build Vite React Frontend ---
FROM node:20-bookworm-slim AS frontend-builder

WORKDIR /app
COPY package*.json ./
RUN npm ci || npm install
COPY . .
RUN npm run build

# --- Stage 3: Production Runtime ---
FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    libcurl4 \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install compiled NanoJS engine to system path
COPY --from=nanojs-builder /build/nanojs /usr/local/bin/nanojs
RUN chmod +x /usr/local/bin/nanojs

# Install production node dependencies (mongodb driver for Atlas bridge)
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy application files
COPY . .

# Copy production static assets
COPY --from=frontend-builder /app/dist ./dist

# Create local data storage directory
RUN mkdir -p backend/data

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

# Starts MongoDB Bridge + NanoJS Engine (:8787) + Reverse Proxy & Keep-Alive Runner
CMD ["node", "backend/entrypoint.mjs"]
