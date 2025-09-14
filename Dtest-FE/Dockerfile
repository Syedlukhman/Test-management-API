# ---- build stage ----
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci
COPY . .

# Build your React app -> /app/build
RUN npm run build

# ---- run stage (Nginx) ----
FROM nginx:1.27-alpine

# Custom Nginx config (listens on 3000 and proxies /api to api:5000)
COPY ./nginx/default.conf /etc/nginx/conf.d/default.conf

# Static files
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 3000