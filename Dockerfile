# ETAPA 1: Construir Frontend
FROM node:18-alpine as build-frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

# ETAPA 2: Imagen Final (Python + Frontend compilado)
FROM python:3.10-slim
WORKDIR /app

# Instalar Backend
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./app ./app

# Copiar Frontend compilado a carpeta estática
COPY --from=build-frontend /app/frontend/dist /app/static

ENV PORT=8080
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]