FROM oven/bun:1

WORKDIR /app

# Install dependencies cleanly from lockfile
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy application source
COPY . .

# Build Vite frontend bundle into /app/dist
RUN bun run build

# Ensure persistent directories exist
RUN mkdir -p /app/data /app/uploads

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["bun", "server/index.ts"]
