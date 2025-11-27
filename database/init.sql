-- Initialisation de la base de données MySQL

-- Créer la table users si elle n'existe pas
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Créer un index sur l'email pour les performances
CREATE INDEX idx_email ON users(email);

-- Créer un index sur created_at pour le tri
CREATE INDEX idx_created_at ON users(created_at);

-- Insérer des données de test (seulement si la table est vide)
INSERT IGNORE INTO users (name, email) VALUES 
('Alice Dupont', 'alice.dupont@example.com'),
('Bob Martin', 'bob.martin@example.com'),
('Charlie Dubois', 'charlie.dubois@example.com'),
('Diana Lambert', 'diana.lambert@example.com'),
('Éric Moreau', 'eric.moreau@example.com');

-- Afficher un message de confirmation
SELECT '✅ Base de données initialisée avec succès' as status;

-- Afficher les utilisateurs créés
SELECT '📊 Utilisateurs dans la base:' as message;
SELECT id, name, email, created_at FROM users ORDER BY id;