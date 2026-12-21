FROM node:22-bookworm-slim AS dev
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
CMD ["npm", "run", "dev"]

FROM dev AS build
RUN npm run build

FROM mcr.microsoft.com/playwright:v1.56.1-noble AS e2e
WORKDIR /app
COPY --from=dev /app/ ./
CMD ["npm", "run", "test:e2e"]

FROM nginx:stable-alpine AS web
COPY --from=build /app/dist/ /usr/share/nginx/html/
