FROM node:22-bookworm-slim AS nodebase

FROM eclipse-temurin:21-jdk-noble

# Copy Node.js 22 runtime and npm from official Node image
COPY --from=nodebase /usr/local/bin/node /usr/local/bin/node
COPY --from=nodebase /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Install Python 3.12 for the code judge
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Create unprivileged user for executing submitted candidate code
RUN groupadd -g 10001 coderunner \
    && useradd -u 10001 -g 10001 -M -s /usr/sbin/nologin coderunner

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Restrict /app so the unprivileged coderunner user cannot inspect app code or logs
RUN mkdir -p /app/logs && chmod 700 /app

ENV NODE_ENV=production
ENV EXECUTION_MODE=local
ENV EXECUTION_UID=10001
ENV EXECUTION_GID=10001

EXPOSE 5000

CMD ["npm", "start"]
