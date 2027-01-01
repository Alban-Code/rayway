-- La vérification d'adresse ne s'exige qu'à la connexion, et une session se prolonge à l'usage :
-- sans cela, un compte déjà connecté pourrait ne jamais vérifier la sienne.
DELETE FROM "Session"
WHERE "userId" IN (SELECT "id" FROM "User" WHERE "emailVerified" = false);
