const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 8080;  // ⬅️ MODIFIÉ ICI

console.log('🎨 Démarrage du frontend...');

// Servir les fichiers statiques
app.use(express.static('public'));

// Middleware pour parser le JSON
app.use(express.json());

// Configuration du backend
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';  // ⬅️ MODIFIÉ ICI

// Route de santé
app.get('/health', (req, res) => {
  console.log('✅ Health check frontend');
  res.json({ 
    status: 'Frontend is running!',
    timestamp: new Date().toISOString(),
    backend_url: BACKEND_URL
  });
});

// Proxy pour le backend
app.get('/api/health', async (req, res) => {
  try {
    console.log('🔗 Proxy: /api/health');
    const response = await fetch(`${BACKEND_URL}/health`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy health:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    console.log('🔗 Proxy: /api/users');
    const response = await fetch(`${BACKEND_URL}/users`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy users:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    console.log('🔗 Proxy: /api/users/' + req.params.id);
    const response = await fetch(`${BACKEND_URL}/users/${req.params.id}`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy user:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    console.log('🔗 Proxy: POST /api/users', req.body);
    const response = await fetch(`${BACKEND_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy POST users:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    console.log('🔗 Proxy: PUT /api/users/' + req.params.id, req.body);
    const response = await fetch(`${BACKEND_URL}/users/${req.params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy PUT user:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    console.log('🔗 Proxy: DELETE /api/users/' + req.params.id);
    const response = await fetch(`${BACKEND_URL}/users/${req.params.id}`, {
      method: 'DELETE'
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('❌ Erreur proxy DELETE user:', error.message);
    res.status(500).json({ error: 'Erreur de connexion au backend' });
  }
});

// Route principale
app.get('/', (req, res) => {
  console.log('📄 Page principale demandée');
  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gestion des Utilisateurs - Docker</title>
        <style>
            body { 
                font-family: Arial, sans-serif; 
                margin: 40px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            .container { 
                max-width: 1200px; 
                margin: 0 auto;
                background: rgba(255,255,255,0.1);
                padding: 30px;
                border-radius: 15px;
                backdrop-filter: blur(10px);
            }
            button { 
                padding: 10px 15px; 
                margin: 5px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            }
            .btn-primary { background: #4CAF50; color: white; }
            .btn-warning { background: #ff9800; color: white; }
            .btn-danger { background: #f44336; color: white; }
            .btn-info { background: #2196F3; color: white; }
            button:hover { opacity: 0.9; }
            .result { 
                margin: 20px 0; 
                padding: 15px;
                border-radius: 5px;
                background: rgba(255,255,255,0.2);
            }
            .success { color: #90EE90; }
            .error { color: #FF6B6B; }
            .form-group { margin-bottom: 15px; }
            input { 
                padding: 8px; 
                margin: 5px;
                width: 250px;
                border: 1px solid #ddd;
                border-radius: 4px;
            }
            .user-card {
                background: rgba(255,255,255,0.15);
                padding: 15px;
                margin: 10px 0;
                border-radius: 8px;
                border-left: 4px solid #4CAF50;
            }
            .user-actions {
                margin-top: 10px;
            }
            .modal {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
            }
            .modal-content {
                background: white;
                color: #333;
                margin: 15% auto;
                padding: 20px;
                width: 400px;
                border-radius: 8px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Gestion des Utilisateurs - Docker</h1>
            
            <h2>Ajouter un Utilisateur</h2>
            <div class="form-group">
                <input type="text" id="name" placeholder="Nom complet">
                <input type="email" id="email" placeholder="Email">
                <button class="btn-primary" onclick="addUser()">➕ Ajouter</button>
            </div>
            
            <h2>Liste des Utilisateurs</h2>
            <button class="btn-info" onclick="loadUsers()">🔄 Actualiser</button>
            <div id="usersList"></div>
            
            <div id="results"></div>
        </div>

        <!-- Modal pour l'édition -->
        <div id="editModal" class="modal">
            <div class="modal-content">
                <h3>Modifier l'utilisateur</h3>
                <input type="hidden" id="editUserId">
                <div class="form-group">
                    <input type="text" id="editName" placeholder="Nom">
                </div>
                <div class="form-group">
                    <input type="email" id="editEmail" placeholder="Email">
                </div>
                <button class="btn-primary" onclick="updateUser()">💾 Enregistrer</button>
                <button class="btn-danger" onclick="closeModal()">❌ Annuler</button>
            </div>
        </div>

        <script>
            let currentUsers = [];

            async function testBackend() {
                try {
                    const response = await fetch('/api/health');
                    if (!response.ok) throw new Error('Erreur HTTP: ' + response.status);
                    const data = await response.json();
                    showResult('✅ Backend: ' + data.message, 'success');
                } catch (error) {
                    showResult('❌ Backend inaccessible', 'error');
                }
            }

            async function loadUsers() {
                try {
                    const response = await fetch('/api/users');
                    if (!response.ok) throw new Error('Erreur HTTP: ' + response.status);
                    currentUsers = await response.json();
                    displayUsers(currentUsers);
                    showResult('👥 ' + currentUsers.length + ' utilisateur(s) chargé(s)', 'success');
                } catch (error) {
                    showResult('❌ Erreur chargement: ' + error.message, 'error');
                }
            }

            async function addUser() {
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;
                
                if (name && email) {
                    try {
                        const response = await fetch('/api/users', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name, email })
                        });
                        
                        if (!response.ok) throw new Error('Erreur HTTP: ' + response.status);
                        
                        const user = await response.json();
                        showResult('✅ Utilisateur ajouté: ' + user.name, 'success');
                        
                        document.getElementById('name').value = '';
                        document.getElementById('email').value = '';
                        loadUsers();
                    } catch (error) {
                        showResult('❌ Erreur ajout: ' + error.message, 'error');
                    }
                } else {
                    showResult('❌ Remplissez tous les champs', 'error');
                }
            }

            function openEditModal(userId) {
                const user = currentUsers.find(function(u) { return u.id === userId; });
                if (user) {
                    document.getElementById('editUserId').value = user.id;
                    document.getElementById('editName').value = user.name;
                    document.getElementById('editEmail').value = user.email;
                    document.getElementById('editModal').style.display = 'block';
                }
            }

            function closeModal() {
                document.getElementById('editModal').style.display = 'none';
            }

            async function updateUser() {
                const userId = document.getElementById('editUserId').value;
                const name = document.getElementById('editName').value;
                const email = document.getElementById('editEmail').value;
                
                if (name && email) {
                    try {
                        const response = await fetch('/api/users/' + userId, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name, email })
                        });
                        
                        if (!response.ok) throw new Error('Erreur HTTP: ' + response.status);
                        
                        const result = await response.json();
                        showResult('✅ Utilisateur modifié: ' + name, 'success');
                        closeModal();
                        loadUsers();
                    } catch (error) {
                        showResult('❌ Erreur modification: ' + error.message, 'error');
                    }
                } else {
                    showResult('❌ Remplissez tous les champs', 'error');
                }
            }

            async function deleteUser(userId) {
                const user = currentUsers.find(function(u) { return u.id === userId; });
                if (user && confirm('Supprimer ' + user.name + ' ?')) {
                    try {
                        const response = await fetch('/api/users/' + userId, {
                            method: 'DELETE'
                        });
                        
                        if (!response.ok) throw new Error('Erreur HTTP: ' + response.status);
                        
                        const result = await response.json();
                        showResult('✅ Utilisateur supprimé: ' + user.name, 'success');
                        loadUsers();
                    } catch (error) {
                        showResult('❌ Erreur suppression: ' + error.message, 'error');
                    }
                }
            }

            function displayUsers(users) {
                const container = document.getElementById('usersList');
                
                if (users.length === 0) {
                    container.innerHTML = '<div class="result">Aucun utilisateur</div>';
                    return;
                }
                
                var usersHTML = '';
                for (var i = 0; i < users.length; i++) {
                    var user = users[i];
                    usersHTML += '<div class="user-card">' +
                        '<strong>' + user.name + '</strong><br>' +
                        '📧 ' + user.email + '<br>' +
                        '🆔 ID: ' + user.id +
                        '<div class="user-actions">' +
                        '<button class="btn-warning" onclick="openEditModal(' + user.id + ')">✏️ Modifier</button>' +
                        '<button class="btn-danger" onclick="deleteUser(' + user.id + ')">🗑️ Supprimer</button>' +
                        '</div>' +
                        '</div>';
                }
                container.innerHTML = usersHTML;
            }

            function showResult(message, type) {
                const div = document.createElement('div');
                div.className = 'result ' + type;
                div.innerHTML = message;
                document.getElementById('results').appendChild(div);
                
                setTimeout(function() {
                    if (div.parentNode) {
                        div.remove();
                    }
                }, 5000);
            }

            // Fermer la modal en cliquant dehors
            window.onclick = function(event) {
                const modal = document.getElementById('editModal');
                if (event.target === modal) {
                    closeModal();
                }
            }

            // Chargement initial
            testBackend();
            loadUsers();
        </script>
    </body>
    </html>
  `);
});

// Démarrer le serveur
app.listen(port, '0.0.0.0', () => {
  console.log('✅ Frontend démarré sur http://0.0.0.0:' + port);
  console.log('🔗 Backend URL: ' + BACKEND_URL);
});