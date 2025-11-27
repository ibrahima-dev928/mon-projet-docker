const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

console.log('🚀 Démarrage du backend...');

// Données en mémoire pour tester
let users = [
  { id: 1, name: 'Alice Dupont', email: 'alice@example.com', created_at: new Date().toISOString() },
  { id: 2, name: 'Bob Martin', email: 'bob@example.com', created_at: new Date().toISOString() }
];

// Route de santé
app.get('/health', (req, res) => {
  console.log('✅ Health check appelé');
  res.json({ 
    status: 'OK', 
    message: 'Backend is running!',
    timestamp: new Date().toISOString(),
    usersCount: users.length
  });
});

// Route test
app.get('/test', (req, res) => {
  res.json({ message: 'Backend fonctionne parfaitement!' });
});

// Route utilisateurs
app.get('/users', (req, res) => {
  res.json(users);
});

// Récupérer un utilisateur par ID
app.get('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'Utilisateur non trouvé' });
  }
  
  res.json(user);
});

// Ajouter un utilisateur
app.post('/users', (req, res) => {
  const { name, email } = req.body;
  
  // Validation des données
  if (!name || !email) {
    return res.status(400).json({ error: 'Le nom et l\'email sont requis' });
  }
  
  // Vérifier si l'email existe déjà
  const emailExists = users.some(u => u.email === email);
  if (emailExists) {
    return res.status(400).json({ error: 'Cet email existe déjà' });
  }
  
  const newUser = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name,
    email,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  users.push(newUser);
  console.log('✅ Utilisateur ajouté:', newUser.name);
  res.status(201).json(newUser);
});

// Modifier un utilisateur
app.put('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, email } = req.body;
  
  console.log('✏️ Modification utilisateur ID:', userId, name, email);
  
  // Validation des données
  if (!name || !email) {
    return res.status(400).json({ error: 'Le nom et l\'email sont requis' });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Utilisateur non trouvé' });
  }
  
  // Vérifier si l'email existe déjà (sauf pour l'utilisateur actuel)
  const emailExists = users.some(u => u.email === email && u.id !== userId);
  if (emailExists) {
    return res.status(400).json({ error: 'Cet email existe déjà' });
  }
  
  // Mettre à jour l'utilisateur
  users[userIndex] = {
    ...users[userIndex],
    name,
    email,
    updated_at: new Date().toISOString()
  };
  
  console.log('✅ Utilisateur modifié:', users[userIndex].name);
  res.json({ 
    message: 'Utilisateur modifié avec succès',
    user: users[userIndex]
  });
});

// Supprimer un utilisateur
app.delete('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  
  console.log('🗑️ Suppression utilisateur ID:', userId);
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Utilisateur non trouvé' });
  }
  
  const deletedUser = users.splice(userIndex, 1)[0];
  
  console.log('✅ Utilisateur supprimé:', deletedUser.name);
  res.json({ 
    message: 'Utilisateur supprimé avec succès',
    user: deletedUser
  });
});

// Démarrer le serveur
app.listen(port, '0.0.0.0', () => {
  console.log(`✅ Backend démarré sur http://0.0.0.0:${port}`);
  console.log(`📊 ${users.length} utilisateurs en mémoire`);
  console.log('🛣️  Routes disponibles:');
  console.log('   GET  /health');
  console.log('   GET  /users');
  console.log('   GET  /users/:id');
  console.log('   POST /users');
  console.log('   PUT  /users/:id');
  console.log('   DELETE /users/:id');
});

console.log('📝 Configuration backend terminée');