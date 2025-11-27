FROM node:18-alpine

WORKDIR /app

# Copier package.json d'abord
COPY package.json ./

# Installation des dépendances
RUN npm config set registry https://registry.npmmirror.com/ && \
    npm cache clean --force && \
    npm install express axios

# Copier le code source
COPY . .

# Créer le dossier public
RUN mkdir -p public

EXPOSE 8080

CMD ["node", "app.js"]