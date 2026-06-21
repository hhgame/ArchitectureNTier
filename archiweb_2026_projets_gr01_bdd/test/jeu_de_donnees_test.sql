-- =============================================================================
-- PROJET : ArchiWeb 2026 - Fixtures (Jeu de données de test)
-- DESCRIPTION : Injection de profils, salles, plannings, contrats et messages.
-- ATTENTION : Tous les mots de passe sont '123456'
-- =============================================================================

USE archiweb_db;

-- Désactivation des clés étrangères le temps de l'injection
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- 1. UTILISATEURS (Coachs, Responsable, Clients, Prospect)
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO users (id, email, password_hash, nom, prenom, role_id, ville) VALUES
(101, 'coach.lucas@pulsefit.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Martin', 'Lucas', 2, 'Mulhouse'),
(102, 'coach.sophie@pulsefit.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Durand', 'Sophie', 2, 'Strasbourg'),
(103, 'resp.alice@pulsefit.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Dubois', 'Alice', 5, 'Colmar'),
(104, 'client.emma@gmail.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Petit', 'Emma', 3, 'Mulhouse'),
(105, 'client.leo@gmail.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Moreau', 'Leo', 3, 'Mulhouse'),
(106, 'prospect.john@gmail.com', '$2b$10$a8JNo/OCqlg/l0qXWLgyvOwiRjCSuWp4p7iGIWHVJxnewMjuy7hlK', 'Doe', 'John', 4, 'Belfort');

-- ---------------------------------------------------------------------------
-- 2. SALLES (Gérées par la responsable Alice)
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO salles (id, responsable_id, nom, adresse, ville, code_postal) VALUES
(101, 103, 'PulseFit Mulhouse Centre', '15 Rue de la Bourse', 'Mulhouse', '68100'),
(102, 103, 'PulseFit Colmar', '10 Avenue de la République', 'Colmar', '68000');

-- ---------------------------------------------------------------------------
-- 3. PROFILS (Coachs et Clients) & AFFILIATIONS
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO coach_profiles (user_id, bio, specialites) VALUES
(101, 'Coach expert en remise en forme et cardio.', 'Cardio, HIIT, Musculation'),
(102, 'Spécialiste Yoga et Pilates.', 'Yoga, Mobilité, Relaxation');

INSERT IGNORE INTO client_profiles (user_id, objectifs, niveau_sportif, rgpd_consent, rgpd_date, salle_id, coach_id) VALUES
(104, 'Perte de poids avant l\'été', 'debutant', TRUE, NOW(), 101, 101),
(105, 'Prise de masse musculaire', 'intermediaire', TRUE, NOW(), 101, 101);

INSERT IGNORE INTO coach_salle_affiliation (salle_id, coach_id) VALUES
(101, 101), (101, 102), (102, 102);

-- ---------------------------------------------------------------------------
-- 4. OFFRES & CONTRATS ACTIFS
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO catalog_items (id, coach_id, titre, type_item, prix_ht, credit_seances) VALUES
(101, 101, 'Pack Découverte 10 Séances', 'pack_seance', 250.00, 10),
(102, 102, 'Abonnement Yoga Mensuel', 'abonnement', 80.00, 0);

INSERT IGNORE INTO contracts (id, client_id, item_id, seances_totales, seances_restantes, statut) VALUES
(101, 104, 101, 10, 8, 'actif'),
(102, 105, 102, 0, 0, 'actif');

-- ---------------------------------------------------------------------------
-- 5. PLANNING (Séances programmées cette semaine)
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO events (id, coach_id, titre, start_time, end_time, type_event, max_participants, salle_id) VALUES
(101, 101, 'CrossFit Intensif', DATE_ADD(NOW(), INTERVAL 1 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 1 DAY), INTERVAL 1 HOUR), 'seance_collective', 12, 101),
(102, 102, 'Yoga Zen Matinal', DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 2 DAY), INTERVAL 1 HOUR), 'seance_collective', 15, 102),
(103, 101, 'Coaching Privé Emma', DATE_ADD(NOW(), INTERVAL 3 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 3 DAY), INTERVAL 1 HOUR), 'seance_individuelle', 1, 101);

-- ---------------------------------------------------------------------------
-- 6. RÉSERVATIONS
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO bookings (id, event_id, client_id, contract_id, statut) VALUES
(101, 101, 104, 101, 'confirme'),
(102, 101, 105, 102, 'confirme'),
(103, 103, 104, 101, 'confirme');

-- ---------------------------------------------------------------------------
-- 7. MESSAGERIE (Chat en direct)
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO messages (id, sender_id, receiver_id, message_content, is_read, sent_at) VALUES
(101, 104, 101, 'Bonjour Lucas, est-ce que je dois amener des baskets propres pour demain ?', TRUE, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(102, 101, 104, 'Bonjour Emma ! Oui, baskets propres obligatoires dans la Salle A. À demain !', FALSE, DATE_SUB(NOW(), INTERVAL 1 HOUR));

-- Réactivation des clés étrangères
SET FOREIGN_KEY_CHECKS = 1;