# Revue d'exposition et controle d'acces des demonstrations

## Etat verifie sur cette branche

- Les cartes et appels a l'action de la vitrine renvoient maintenant vers des pages de presentation produit ou le formulaire Contact.
- Aucun lien public depuis les pages corporate ne cible directement les 15 applications conservees.
- Les fichiers et dossiers des applications sont toujours presents. Sur le serveur local, les anciennes URL repondent encore en HTTP 200 sans authentification. Retirer les liens ne rend donc pas les applications privees.
- Le `vercel.json` de cette branche ne contient pas de regle de controle d'acces ou de reecriture pour ces routes. Il ne faut pas considerer des fichiers statiques comme proteges sans verifier les reglages du projet.
- Aucune URL de production ou de preview Vercel n'est configuree dans ce depot ; l'exposition d'un deploiement existant n'a donc pas pu etre verifiee lors de ce controle local.

## Option adaptee si seules les demos doivent etre privees

Isoler les demonstrations dans un projet ou deploiement Vercel reserve aux presentations, puis activer Deployment Protection sur ce perimetre. Vercel Authentication impose aux visiteurs d'etre membres autorises de l'equipe ; la protection par mot de passe est une autre option selon le plan du compte. Cette protection s'applique au deploiement entier. L'activer sur le site corporate partage rendrait aussi la vitrine inaccessible au public.

Si les applications restent dans le meme deploiement public, il faudra une authentification au niveau des routes avant de servir toute page, ressource, API ou document d'application. Il faudra d'abord inventorier les dependances et parcours de chaque application, puis tester les jetons d'acces, leur expiration, les refus, les ressources profondes et les liens internes. Proteger uniquement les pages HTML laisserait potentiellement des ressources directes accessibles.

## Validation requise avant activation

Choisir le perimetre attendu (deploiement prive separe ou controle par route dans le meme site) et le mode d'acces pour les personnes invitees. Cette revue n'active et ne publie aucun controle d'acces. Toute activation ou modification de production reste a valider explicitement.

Documentation Vercel : [Deployment Protection](https://vercel.com/docs/deployment-protection) et [Password Protection](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/password-protection).
