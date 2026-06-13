# ---------- Etapa de build ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Instala dependencias (incluye devDependencies para poder compilar)
COPY package*.json ./
RUN npm ci

# Copia el código y compila a /app/dist
COPY . .
RUN npm run build

# ---------- Etapa de producción ----------
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Solo dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev

# Copia el build generado en la etapa anterior
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main"]
