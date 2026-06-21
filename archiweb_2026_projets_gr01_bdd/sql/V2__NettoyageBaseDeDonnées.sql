-- =============================================================================
-- PROJET : ArchiWeb 2026
-- SCRIPT : V2__Nettoyage_Comptes.sql
-- DESCRIPTION : Suppression de tous les utilisateurs (et données liées en cascade)
--               à l'exception des comptes de test officiels (@uha.fr).
-- =============================================================================

USE archiweb_db;

-- 1. Suppression des utilisateurs non-test.
-- Note : Grâce aux contraintes ON DELETE CASCADE définies dans la V1, 
-- la suppression d'un utilisateur dans la table 'users' entraînera automatiquement
-- la suppression de ses données dans :
-- client_profiles, coach_profiles, bookings, contracts, invoices, messages, etc.
DELETE FROM users 
WHERE email NOT IN (
    'test.admin@uha.fr',
    'test.responsable@uha.fr',
    'test.prospect@uha.fr',
    'test.client@uha.fr',
    'test.coach@uha.fr'
);

-- 2. Nettoyage des événements "orphelins"
-- Les événements créés par les coachs supprimés n'ont peut-être pas tous été 
-- nettoyés si la contrainte ON DELETE CASCADE manquait sur la table events.
-- Par sécurité, on supprime les événements dont le coach n'existe plus.
DELETE e FROM events e
LEFT JOIN users u ON e.coach_id = u.id
WHERE u.id IS NULL;

-- 3. Nettoyage des Salles "orphelines"
-- Pareil pour les salles gérées par un responsable qui aurait été supprimé.
DELETE s FROM salles s
LEFT JOIN users u ON s.responsable_id = u.id
WHERE u.id IS NULL;

-- 4. Nettoyage du catalogue d'offres (catalog_items)
DELETE c FROM catalog_items c
LEFT JOIN users u ON c.coach_id = u.id
WHERE u.id IS NULL;