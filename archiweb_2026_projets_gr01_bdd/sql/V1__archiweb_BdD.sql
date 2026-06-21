-- =============================================================================
-- PROJET : ArchiWeb 2026 - Solution Coach Sportif
-- DATE : Janvier 2026
-- SYSTEME : MySQL / MariaDB
-- DESCRIPTION : Script complet d'initialisation (Structure + Sécurité + Data)
-- =============================================================================

-- 1. INITIALISATION ET SÉCURITÉ DE LA DATABASE
-- -----------------------------------------------------------------------------
-- Désactivation temporaire des vérifications pour l'ordre de création
SET FOREIGN_KEY_CHECKS = 0;

-- 2. TABLE DES RÔLES ET AUTHENTIFICATION
-- -----------------------------------------------------------------------------
-- Gestion des rôles comme défini dans le besoin (Prospect, Client, Coach...) [cite: 45]
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE, -- ex: ROLE_COACH, ROLE_CLIENT
    libelle VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- Table centrale des utilisateurs (Sécurité & Connexion)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Mot de passe hashé (Bcrypt via NestJS)
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    role_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login DATETIME NULL,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- 3. PROFILS MÉTIERS (Héritage de données)
-- -----------------------------------------------------------------------------
-- Profil spécifique Coach : Gestion de l'activité commerciale [cite: 41]
CREATE TABLE coach_profiles (
    user_id INT PRIMARY KEY,
    bio TEXT,
    specialites VARCHAR(255), -- ex: Yoga, CrossFit
    siret VARCHAR(14),
    tva_applicable BOOLEAN DEFAULT TRUE,
    CONSTRAINT fk_coach_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Profil spécifique Client : Données sensibles & RGPD [cite: 46, 47, 48]
CREATE TABLE client_profiles (
    user_id INT PRIMARY KEY,
    date_naissance DATE,
    adresse TEXT,
    telephone VARCHAR(20),
    objectifs TEXT, -- ex: Perte de poids
    pathologies TEXT, -- Donnée sensible : Blessures, restrictions [cite: 48]
    niveau_sportif ENUM('debutant', 'intermediaire', 'avance', 'athlete') DEFAULT 'debutant',
    rgpd_consent BOOLEAN DEFAULT FALSE, -- Obligatoire [cite: 48]
    rgpd_date DATETIME,
    notes_privees_coach TEXT, -- Visible uniquement par le coach
	salle_id INT NULL,
	coach_id INT NULL,
    CONSTRAINT fk_client_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	CONSTRAINT fk_client_salle FOREIGN KEY (salle_id) REFERENCES salles(id) ON DELETE SET NULL,
	CONSTRAINT fk_client_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. OFFRES, CONTRATS ET FACTURATION
-- -----------------------------------------------------------------------------
-- Catalogue des services et produits [cite: 52, 53]
CREATE TABLE catalog_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT NOT NULL,
    titre VARCHAR(100) NOT NULL,
    description TEXT,
    type_item ENUM('pack_seance', 'abonnement', 'produit_physique', 'programme_digital') NOT NULL,
    prix_ht DECIMAL(10, 2) NOT NULL,
    taux_tva DECIMAL(5, 2) NOT NULL DEFAULT 20.0, -- TVA variable selon type [cite: 52]
    credit_seances INT DEFAULT 0, -- Pour les packs (ex: 10 séances)
    duree_jours INT DEFAULT 0, -- Pour les abonnements (ex: 30 jours)
    stock_quantite INT DEFAULT NULL, -- Pour la boutique [cite: 68]
    is_active BOOLEAN DEFAULT TRUE,
    CONSTRAINT fk_catalog_coach FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Contrats actifs des clients (Support du multi-contrats) [cite: 50]
CREATE TABLE contracts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    item_id INT NOT NULL, -- L'offre achetée
    date_achat DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_expiration DATE NULL, -- Calculé si abonnement
    seances_totales INT DEFAULT 0,
    seances_restantes INT DEFAULT 0, -- Décrémenté à chaque réservation
    statut ENUM('actif', 'epuise', 'expire', 'annule') DEFAULT 'actif',
    CONSTRAINT fk_contract_client FOREIGN KEY (client_id) REFERENCES users(id),
    CONSTRAINT fk_contract_item FOREIGN KEY (item_id) REFERENCES catalog_items(id)
) ENGINE=InnoDB;

-- 5. PLANIFICATION ET AGENDA
-- -----------------------------------------------------------------------------
-- Calendrier des disponibilités et séances [cite: 55, 56]
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT NOT NULL,
    titre VARCHAR(150),
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL, 
    description VARCHAR(2000),
    type_event ENUM('indisponibilite', 'seance_individuelle', 'seance_collective') NOT NULL,
    max_participants INT DEFAULT 1,
    lieu VARCHAR(100),
	salle_id INT NULL,
    CONSTRAINT fk_event_coach FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Réservations (Lien Client <-> Event) [cite: 57]
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    client_id INT NOT NULL,
    contract_id INT NULL, -- Contrat utilisé pour payer (si applicable)
    statut ENUM('confirme', 'liste_attente', 'annule_client', 'annule_coach', 'realise') DEFAULT 'confirme',
    feedback_client INT NULL, -- Note 1-5
    commentaire_client TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_client FOREIGN KEY (client_id) REFERENCES users(id),
    CONSTRAINT fk_booking_contract FOREIGN KEY (contract_id) REFERENCES contracts(id)
) ENGINE=InnoDB;

-- 6. BIBLIOTHÈQUE MÉTIER & DONNÉES SPORTIVES
-- -----------------------------------------------------------------------------
-- Banque d'exercices [cite: 62]
CREATE TABLE exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    categorie VARCHAR(50), -- Cardio, Muscu, Stretching
    media_url VARCHAR(255), -- Lien vidéo/image
    coach_owner_id INT NULL, -- NULL si exercice système global, sinon ID coach
    CONSTRAINT fk_exercise_owner FOREIGN KEY (coach_owner_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Tracking de données (Garmin/Strava) [cite: 65]
CREATE TABLE tracking_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    source ENUM('manuel', 'garmin', 'strava', 'apple_health') DEFAULT 'manuel',
    type_donnee ENUM('poids', 'fc_repos', 'calories', 'distance_hebdo') NOT NULL,
    valeur DECIMAL(10, 2) NOT NULL,
    date_mesure DATE NOT NULL,
    CONSTRAINT fk_tracking_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. MESSAGERIE INTERNE
-- -----------------------------------------------------------------------------
-- Communication sécurisée [cite: 69]
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    message_content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id),
    CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 8. INDEXATION (Performance & Recherche)
-- -----------------------------------------------------------------------------
-- Optimisation pour la contrainte < 500ms 
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_event_dates ON events(start_time, end_time);
CREATE INDEX idx_booking_statut ON bookings(statut);
CREATE INDEX idx_contract_client ON contracts(client_id, statut);

CREATE TABLE invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference VARCHAR(50) NOT NULL UNIQUE,
    date_emission DATETIME DEFAULT CURRENT_TIMESTAMP,
    montant_ht DECIMAL(10, 2) NOT NULL,
    montant_tva DECIMAL(10, 2) NOT NULL,
    montant_ttc DECIMAL(10, 2) NOT NULL,
    statut ENUM('en_attente', 'payee', 'annulee') DEFAULT 'payee',
    client_id INT NOT NULL,
    contract_id INT NOT NULL,
    CONSTRAINT fk_invoice_client FOREIGN KEY (client_id) REFERENCES users(id),
    CONSTRAINT fk_invoice_contract FOREIGN KEY (contract_id) REFERENCES contracts(id)
) ENGINE=InnoDB;


-- 1. SALLES & AFFILIATIONS (Pour le Responsable)
CREATE TABLE salles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    responsable_id INT NOT NULL,
    nom VARCHAR(100) NOT NULL,
    adresse TEXT,
    ville VARCHAR(100),
    code_postal VARCHAR(20),
    latitude DECIMAL(10, 8), -- Pour la géolocalisation
    longitude DECIMAL(11, 8),
	is_active BOOLEAN DEFAULT true,
    CONSTRAINT fk_salle_resp FOREIGN KEY (responsable_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE coach_salle_affiliation (
    salle_id INT NOT NULL,
    coach_id INT NOT NULL,
    PRIMARY KEY (salle_id, coach_id),
    CONSTRAINT fk_aff_salle FOREIGN KEY (salle_id) REFERENCES salles(id),
    CONSTRAINT fk_aff_coach FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 2. PROGRAMMES
CREATE TABLE programmes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT NOT NULL,
    titre VARCHAR(150) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_prog_coach FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE programme_exercices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    programme_id INT NOT NULL,
    exercice_id INT NOT NULL,
    ordre INT NOT NULL,
    series INT,
    reps VARCHAR(50),
    CONSTRAINT fk_pe_prog FOREIGN KEY (programme_id) REFERENCES programmes(id),
    CONSTRAINT fk_pe_ex FOREIGN KEY (exercice_id) REFERENCES exercises(id)
) ENGINE=InnoDB;

-- 3. CRM : TAGS ET GROUPES
CREATE TABLE tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT NOT NULL,
    libelle VARCHAR(50) NOT NULL,
	`couleur` VARCHAR(20) DEFAULT '#3b82f6',
    CONSTRAINT fk_tag_coach FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE client_tags (
    client_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (client_id, tag_id),
    CONSTRAINT fk_ct_client FOREIGN KEY (client_id) REFERENCES users(id),
    CONSTRAINT fk_ct_tag FOREIGN KEY (tag_id) REFERENCES tags(id)
) ENGINE=InnoDB;

-- 4. GÉOLOCALISATION COACH (Pour la recherche Prospect)
ALTER TABLE users 
ADD COLUMN ville VARCHAR(100),
ADD COLUMN code_postal VARCHAR(20),
ADD COLUMN latitude DECIMAL(10, 8),
ADD COLUMN longitude DECIMAL(11, 8);


/** Suppression USER delete en CASCADE (Destruction Totale) */

-- 1. Désactivation temporaire des sécurités
SET FOREIGN_KEY_CHECKS = 0;

-- =======================================================
-- NIVEAU 1 : TABLES DIRECTEMENT LIÉES AU CLIENT
-- =======================================================
ALTER TABLE bookings DROP FOREIGN KEY fk_booking_client;
ALTER TABLE bookings ADD CONSTRAINT fk_booking_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE contracts DROP FOREIGN KEY fk_contract_client;
ALTER TABLE contracts ADD CONSTRAINT fk_contract_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE invoices DROP FOREIGN KEY fk_invoice_client;
ALTER TABLE invoices ADD CONSTRAINT fk_invoice_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE client_tags DROP FOREIGN KEY fk_ct_client;
ALTER TABLE client_tags ADD CONSTRAINT fk_ct_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE tracking_data DROP FOREIGN KEY fk_tracking_client;
ALTER TABLE tracking_data ADD CONSTRAINT fk_tracking_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE;

-- =======================================================
-- NIVEAU 1 : TABLES DIRECTEMENT LIÉES AU COACH / RESPONSABLE
-- =======================================================
ALTER TABLE events DROP FOREIGN KEY fk_event_coach;
ALTER TABLE events ADD CONSTRAINT fk_event_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE catalog_items DROP FOREIGN KEY fk_catalog_coach;
ALTER TABLE catalog_items ADD CONSTRAINT fk_catalog_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE exercises DROP FOREIGN KEY fk_exercise_owner;
ALTER TABLE exercises ADD CONSTRAINT fk_exercise_owner FOREIGN KEY (coach_owner_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE programmes DROP FOREIGN KEY fk_prog_coach;
ALTER TABLE programmes ADD CONSTRAINT fk_prog_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE tags DROP FOREIGN KEY fk_tag_coach;
ALTER TABLE tags ADD CONSTRAINT fk_tag_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE coach_salle_affiliation DROP FOREIGN KEY fk_aff_coach;
ALTER TABLE coach_salle_affiliation ADD CONSTRAINT fk_aff_coach FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE salles DROP FOREIGN KEY fk_salle_resp;
ALTER TABLE salles ADD CONSTRAINT fk_salle_resp FOREIGN KEY (responsable_id) REFERENCES users(id) ON DELETE CASCADE;

-- =======================================================
-- NIVEAU 1 : MESSAGERIE GLOBALE
-- =======================================================
ALTER TABLE messages DROP FOREIGN KEY fk_msg_sender;
ALTER TABLE messages ADD CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE messages DROP FOREIGN KEY fk_msg_receiver;
ALTER TABLE messages ADD CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE;


-- =======================================================
-- NIVEAU 2 & 3 : EFFET DOMINO (Le fix de ton erreur 500)
-- =======================================================

-- Si l'Offre du coach disparaît -> Le contrat du client disparaît
ALTER TABLE contracts DROP FOREIGN KEY fk_contract_item;
ALTER TABLE contracts ADD CONSTRAINT fk_contract_item FOREIGN KEY (item_id) REFERENCES catalog_items(id) ON DELETE CASCADE;

-- Si le Contrat disparaît -> La facture liée disparaît
ALTER TABLE invoices DROP FOREIGN KEY fk_invoice_contract;
ALTER TABLE invoices ADD CONSTRAINT fk_invoice_contract FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE;

-- Si le Programme ou l'Exercice du coach disparaît -> Les lignes de composition du programme disparaissent
ALTER TABLE programme_exercices DROP FOREIGN KEY fk_pe_prog;
ALTER TABLE programme_exercices ADD CONSTRAINT fk_pe_prog FOREIGN KEY (programme_id) REFERENCES programmes(id) ON DELETE CASCADE;

ALTER TABLE programme_exercices DROP FOREIGN KEY fk_pe_ex;
ALTER TABLE programme_exercices ADD CONSTRAINT fk_pe_ex FOREIGN KEY (exercice_id) REFERENCES exercises(id) ON DELETE CASCADE;

ALTER TABLE bookings DROP FOREIGN KEY fk_booking_contract;

ALTER TABLE bookings ADD CONSTRAINT fk_booking_contract FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE;

-- 8. Réactivation des sécurités
SET FOREIGN_KEY_CHECKS = 1;



-- =============================================================================
-- JEU DE DONNÉES DE TEST (SEEDS)
-- =============================================================================

-- A. Création des Rôles
DELETE FROM roles; -- Sécurité
INSERT INTO roles (id, code, libelle) VALUES 
(1, 'ADMIN', 'Administrateur Système'),
(2, 'COACH', 'Coach Sportif'),
(3, 'CLIENT', 'Client'),
(4, 'PROSPECT', 'Prospect'),
(5, 'RESPONSABLE', 'Responsable de Salle');

-- B. Création des Utilisateurs (Mots de passe fictifs pour l'exemple)
INSERT INTO users (email, password_hash, nom, prenom, role_id) VALUES 
('joel.heinis@uha.fr', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Heinis', 'Joël', 2);

-- 2. Un Client (Hugo)
INSERT INTO users (email, password_hash, nom, prenom, role_id) VALUES 
('hugo.hammer@student.uha.fr', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Hammer', 'Hugo', 3);

-- 3. Un Prospect
INSERT INTO users (email, password_hash, nom, prenom, role_id) VALUES 
('prospect@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Doe', 'John', 4);

-- C. Détails des Profils
-- Profil Coach
INSERT INTO coach_profiles (user_id, bio, specialites, siret) VALUES 
(1, 'Coach expert en transformation physique et préparation athlétique.', 'Musculation, Crossfit, Nutrition', '12345678900012');

-- Profil Client (Données médicales)
INSERT INTO client_profiles (user_id, objectifs, pathologies, rgpd_consent, rgpd_date) VALUES 
(2, 'Préparation Marathon 2026', 'Douleur récurrente genou gauche (Ménisque)', TRUE, NOW());

-- D. Catalogue Offres
INSERT INTO catalog_items (coach_id, titre, type_item, prix_ht, credit_seances) VALUES 
(1, 'Pack Découverte (5 Séances)', 'pack_seance', 250.00, 5),
(1, 'Abonnement Suivi Premium', 'abonnement', 99.00, 0);

-- E. Contrat (Achat)
INSERT INTO contracts (client_id, item_id, seances_totales, seances_restantes) VALUES 
(2, 1, 5, 5); -- Hugo a acheté le pack de 5 séances

-- F. Agenda & Réservation
-- Création d'une séance Lundi prochain à 10h
INSERT INTO events (coach_id, titre, start_time, end_time, type_event) VALUES 
(1, 'Coaching Individuel - Jambes', DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 2 DAY), INTERVAL 1 HOUR), 'seance_individuelle');

-- Hugo réserve cette séance
INSERT INTO bookings (event_id, client_id, contract_id, statut) VALUES 
(1, 2, 1, 'confirme');

-- Mise à jour automatique du solde (Simulée ici, à faire par le Backend NestJS)
UPDATE contracts SET seances_restantes = 4 WHERE id = 1;

-- G. Données Sportives
INSERT INTO tracking_data (client_id, source, type_donnee, valeur, date_mesure) VALUES 
(2, 'garmin', 'distance_hebdo', 42.5, CURDATE());

-- Réactivation des vérifications de clés étrangères
SET FOREIGN_KEY_CHECKS = 0;



-- --------------------DONNEES SUPPLEMENTAIRES------------------------------------------ --

-- ---------------------------------------------------------------------------
-- 1. COACHS SUPPLÉMENTAIRES (Mot de passe : 123456)
-- ---------------------------------------------------------------------------
INSERT INTO users (email, password_hash, nom, prenom, role_id) VALUES
('coach.martin@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Martin', 'Lucas', 1),
('coach.durand@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Durand', 'Sophie', 2),
('coach.bernard@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Bernard', 'Alex', 2);

INSERT INTO coach_profiles (user_id, bio, specialites, siret) VALUES
(4, 'Spécialiste endurance & trail.', 'Running, Trail', '11111111111111'),
(5, 'Coach bien-être & yoga.', 'Yoga, Pilates', '22222222222222'),
(6, 'Coach force & performance.', 'Powerlifting, Musculation', '33333333333333');

-- ---------------------------------------------------------------------------
-- 2. CLIENTS SUPPLÉMENTAIRES (Mot de passe : 123456)
-- ---------------------------------------------------------------------------
INSERT INTO users (email, password_hash, nom, prenom, role_id) VALUES
('client1@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Petit', 'Emma', 3),
('client2@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Moreau', 'Leo', 3),
('client3@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Fournier', 'Clara', 3),
('client4@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Girard', 'Noah', 3),
('client5@gmail.com', '$2b$10$EpRnTzVlqHNP0zQx.jbQ.e3.6aM.QxY/0.WdC/E.q0q.1.1', 'Andre', 'Ines', 3);

INSERT INTO client_profiles (user_id, objectifs, niveau_sportif, rgpd_consent, rgpd_date) VALUES
(7, 'Perte de poids', 'debutant', TRUE, NOW()),
(8, 'Prise de masse', 'intermediaire', TRUE, NOW()),
(9, 'Remise en forme', 'debutant', TRUE, NOW()),
(10, 'Préparation compétition', 'avance', TRUE, NOW()),
(11, 'Bien-être général', 'debutant', TRUE, NOW());

-- ---------------------------------------------------------------------------
-- 3. OFFRES SUPPLÉMENTAIRES (PACKS / ABONNEMENTS / PROGRAMMES)
-- ---------------------------------------------------------------------------
INSERT INTO catalog_items (coach_id, titre, type_item, prix_ht, credit_seances, duree_jours) VALUES
(1, 'Pack Intensif 10 Séances', 'pack_seance', 450.00, 10, 0),
(4, 'Pack Trail 8 Séances', 'pack_seance', 360.00, 8, 0),
(5, 'Abonnement Yoga Mensuel', 'abonnement', 70.00, 0, 30),
(6, 'Programme Force 12 Semaines', 'programme_digital', 120.00, 0, 84);

-- ---------------------------------------------------------------------------
-- 4. CONTRATS VARIÉS (actif / expiré / épuisé)
-- ---------------------------------------------------------------------------
INSERT INTO contracts (client_id, item_id, seances_totales, seances_restantes, statut) VALUES
(7, 3, 10, 7, 'actif'),
(8, 4, 8, 0, 'epuise'),
(9, 5, 0, 0, 'actif'),
(10, 6, 0, 0, 'expire'),
(11, 3, 10, 10, 'actif');

-- --------------------------------------------------------------------------
-- 5. AGENDA CHARGÉ (PLUSIEURS COACHS / TYPES)
-- ---------------------------------------------------------------------------
INSERT INTO events (coach_id, titre, start_time, end_time, type_event, max_participants, lieu) VALUES
(1, 'Séance Individuelle Haut du Corps', DATE_ADD(NOW(), INTERVAL 3 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 3 DAY), INTERVAL 1 HOUR), 'seance_individuelle', 1, 'Salle A'),
(1, 'Cardio Collectif', DATE_ADD(NOW(), INTERVAL 4 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 4 DAY), INTERVAL 1 HOUR), 'seance_collective', 6, 'Salle B'),
(4, 'Sortie Trail', DATE_ADD(NOW(), INTERVAL 5 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 5 DAY), INTERVAL 2 HOUR), 'seance_collective', 8, 'Forêt'),
(5, 'Yoga Matinal', DATE_ADD(NOW(), INTERVAL 6 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 6 DAY), INTERVAL 1 HOUR), 'seance_collective', 12, 'Studio Zen'),
(6, 'Force & Squat', DATE_ADD(NOW(), INTERVAL 7 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 7 DAY), INTERVAL 1 HOUR), 'seance_individuelle', 1, 'Salle Power');

-- ---------------------------------------------------------------------------
-- 6. RÉSERVATIONS (feedback, annulations, liste attente)
-- ---------------------------------------------------------------------------
INSERT INTO bookings (event_id, client_id, contract_id, statut, feedback_client) VALUES
(2, 7, 2, 'realise', 5),
(3, 8, 2, 'realise', 4),
(4, 9, 3, 'confirme', NULL),
(5, 10, NULL, 'annule_client', NULL),
(4, 11, NULL, 'liste_attente', NULL);

-- ---------------------------------------------------------------------------
-- 7. DONNÉES SPORTIVES MULTI-SOURCES
-- ---------------------------------------------------------------------------
INSERT INTO tracking_data (client_id, source, type_donnee, valeur, date_mesure) VALUES
(7, 'manuel', 'poids', 68.2, CURDATE()),
(7, 'garmin', 'distance_hebdo', 32.5, CURDATE()),
(8, 'apple_health', 'calories', 2450, CURDATE()),
(9, 'garmin', 'distance_hebdo', 41.8, CURDATE()),
(10, 'manuel', 'fc_repos', 52, CURDATE()),
(11, 'manuel', 'poids', 59.0, CURDATE());

-- ---------------------------------------------------------------------------
-- 8. MESSAGERIE (CAS RÉELS)
-- ---------------------------------------------------------------------------
INSERT INTO messages (sender_id, receiver_id, message_content, is_read) VALUES
(7, 1, 'Bonjour coach, je serai en retard.', TRUE),
(1, 7, 'Pas de souci, on adapte la séance.', TRUE),
(8, 5, 'Le yoga est-il adapté aux débutants ?', TRUE),
(5, 8, 'Oui, aucun prérequis 🙂', TRUE),
(9, 4, 'La sortie trail est maintenue ?', FALSE);

-- Suppression pour éviter les doublons
DELETE FROM users WHERE email = 'test.admin@uha.fr';

-- Insertion avec le hash correct pour '123456'
INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('test.admin@uha.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Admin', 'Admin', 1, 'Mulhouse');
INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('test.responsable@uha.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Responsable', 'Responsable', 5, 'Mulhouse');
INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('test.prospect@uha.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Prospect', 'Prospect', 4, 'Mulhouse');


INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('test.client@uha.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Client', 'Client', 3, 'Mulhouse');


INSERT INTO users (email, password_hash, nom, prenom, role_id, ville) VALUES 
('test.coach@uha.fr', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Coach', 'Coach', 2, 'Mulhouse');

SET FOREIGN_KEY_CHECKS = 1;

-- 2. Création administrateur


-- FIN DU SCRIPT