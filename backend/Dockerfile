FROM node:18-alpine

WORKDIR /app

# Copier package.json d'abord
COPY package.json ./

# Configuration npm et installation de TOUTES les dépendances
RUN npm config set registry https://registry.npmmirror.com/ && \
    npm cache clean --force && \
    npm install express mysql2 redis cors

# Copier le code source
COPY . .

EXPOSE 3000

CMD ["node", "app.js"]