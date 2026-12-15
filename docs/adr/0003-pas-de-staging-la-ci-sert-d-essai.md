# Pas de staging : la CI sert d'environnement d'essai

Il n'y a que la production. À chaque PR, la CI monte la stack complète (API, base, front) sur une base jetable et y exécute les tests d'intégration et de bout en bout. Un second VPS doublerait coût et maintenance pour un gain faible tant qu'il n'y a qu'une personne qui développe.

À revoir si le projet a plusieurs contributeurs ou si une migration risquée demande une répétition sur des données réelles.
