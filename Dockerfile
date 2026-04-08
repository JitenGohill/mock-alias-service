# Stage 1: Build the React UI
FROM node:22-alpine AS ui-build
WORKDIR /app/ui
COPY ui/package*.json ./
RUN npm ci
COPY ui/ ./
RUN npm run build

# Stage 2: Build the server
FROM node:22-alpine AS server-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npx tsc

# Stage 3: Production image
FROM node:22-alpine
WORKDIR /app

# Install production server deps only
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# Copy compiled server
COPY --from=server-build /app/server/dist ./server/dist

# Copy built UI
COPY --from=ui-build /app/ui/dist ./ui/dist

# Create data directory for SQLite
RUN mkdir -p /app/server/data

ENV PORT=4001
ENV DB_PATH=/app/server/data/alias.db
ENV NODE_ENV=production

EXPOSE 4001

CMD ["node", "server/dist/server.js"]
