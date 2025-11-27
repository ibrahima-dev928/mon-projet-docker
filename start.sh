#!/bin/sh
echo "🚀 Démarrage de l'application sur Render.com..."

# Démarrer le backend en arrière-plan
echo "📡 Démarrage du backend sur le port 3000..."
cd /app/backend && node app.js &

# Attendre que le backend soit prêt
echo "⏳ Attente du démarrage du backend..."
sleep 3

# Démarrer le frontend sur le port Render (10000)
echo "🎨 Démarrage du frontend sur le port $PORT..."
cd /app/frontend && node app.js