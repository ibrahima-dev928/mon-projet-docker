FROM node:18-alpine

WORKDIR /app

# Installer les dépendances du backend
COPY backend/package*.json ./backend/
RUN cd backend && npm install

# Installer les dépendances du frontend  
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install

# Copier le code source
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Script de démarrage
COPY start.sh ./
RUN chmod +x start.sh

# Port pour Render
EXPOSE 10000
ENV PORT=10000

CMD ["./start.sh"]