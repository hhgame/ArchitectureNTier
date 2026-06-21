-- Suppression pour éviter les doublons lors des re-déploiements
DELETE FROM users WHERE email = 'admin@pulsefit.fr';

-- Création du compte admin@pulsefit.fr (Mot de passe : 123456)
INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('admin@pulsefit.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Admin', 'Admin', 1, 'Mulhouse');