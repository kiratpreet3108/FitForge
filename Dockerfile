# ===================================================
# Multi-stage Dockerfile for FitForge (All-In-One Unified Deployment)
# ===================================================

# ---------------------------------------------------
# Stage 1: Build the React + Vite Frontend SPA
# ---------------------------------------------------
FROM node:20-bookworm-slim AS frontend-builder
WORKDIR /app/frontend
COPY code/frontend/package*.json ./
RUN npm install
COPY code/frontend ./
RUN npm run build

# ---------------------------------------------------
# Stage 2: Node.js Backend + Python ML Subprocess + SQLite
# ---------------------------------------------------
FROM node:20-bookworm-slim

# Install Python 3 for Scikit-Learn ML inference
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Setup Python ML environment
COPY code/ml/requirements.txt /app/ml/requirements.txt
RUN python3 -m venv /app/ml/.venv && \
    /app/ml/.venv/bin/pip install --no-cache-dir -r /app/ml/requirements.txt
COPY code/ml /app/ml

# Setup Node.js backend
WORKDIR /app/backend
COPY code/backend/package*.json ./
RUN npm install --omit=dev
COPY code/backend ./

# Copy built frontend assets to backend/public
COPY --from=frontend-builder /app/frontend/dist /app/backend/public

# Ensure directory exists for SQLite database persistence
RUN mkdir -p /app/backend/data

# Environment configuration
ENV NODE_ENV=production
ENV PORT=10000
ENV PYTHON_EXECUTABLE=/app/ml/.venv/bin/python3

EXPOSE 10000

# Run migrations, seed national benchmarks, and start unified server
CMD ["sh", "-c", "node db/migrate.js && node db/seed.js && node server.js"]
