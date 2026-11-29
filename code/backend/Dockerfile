# ===================================================
# FitForge Backend + ML Subprocess Container
# ===================================================
FROM node:20-bookworm-slim

# Install Python 3 and dependencies for ML scikit-learn model
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Setup Python environment for ML prediction
COPY ml/requirements.txt /app/ml/requirements.txt
RUN python3 -m venv /app/ml/.venv && \
    /app/ml/.venv/bin/pip install --no-cache-dir -r /app/ml/requirements.txt

# Copy ML source and trained models
COPY ml /app/ml

# Setup Node.js backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --omit=dev

# Copy backend application code
COPY backend ./

# Ensure data directory exists for SQLite persistence
RUN mkdir -p /app/backend/data

# Environment configuration
ENV NODE_ENV=production
ENV PORT=5000
ENV PYTHON_EXECUTABLE=/app/ml/.venv/bin/python3

EXPOSE 5000

# Run migrations, seed Khelo India cohort data if not seeded, and start server
CMD ["sh", "-c", "node db/migrate.js && node db/seed.js && node server.js"]
