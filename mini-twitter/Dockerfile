# Build the existing React frontend.
FROM node:22.21.0-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run Express and serve the compiled frontend from the same URL.
FROM node:22.21.0-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
USER node
EXPOSE 5000
CMD ["node", "server/api.js"]
