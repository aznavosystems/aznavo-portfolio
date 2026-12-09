# Phase 25.2 — comparatif SecureCloud (références internes)

Cette note est destinée à la maintenance du tableau. Elle n’est pas publiée dans `dist`.

## SecureCloud

Référence de production fournie pour la vérification en lecture seule : commit [`9e17310b3f6acbc77b9b48ec7a543e75ff2d9ce6`](https://github.com/aznavosystems/securecloud/commit/9e17310b3f6acbc77b9b48ec7a543e75ff2d9ce6).

Les treize capacités comparées sont intégrées dans ce commit. Les quatre fonctions OCR/IA sont conditionnées par les capacités accordées au compte, le consentement au traitement distant, les droits d’accès au document, la configuration du service et les quotas. Le tableau marque l’intégration en vert; ses notes de conditions sont réservées aux cas orange des concurrents.

Implémentations consultées :

- Chiffrement et enveloppement des clés : `src/app/services/crypto.service.ts`, `src/app/services/team-file-crypto.ts`.
- TOTP : `secure-cloud-api/routes/auth.js`.
- Clés, comptes, organisations, ACL, partage et audit : `src/app/key-management/`, `secure-cloud-api/routes/organizations.js`, `secure-cloud-api/routes/organization-workspace.js`, `secure-cloud-api/routes/share-links.js`, `secure-cloud-api/routes/activity.js`.
- OCR, analyse, résumé et assistant : `src/app/intelligence/`, `src/app/files/files.production.ts`, `secure-cloud-api/document-intelligence/`, montages production dans `secure-cloud-api/server.js`.

## Google Workspace / Drive

- [Gemini dans Google Drive](https://support.google.com/drive/answer/15095275?hl=en-5) — disponibilité et expérience susceptibles de dépendre du compte ou des réglages administrateur.
- [Chiffrement côté client Drive](https://support.google.com/drive/answer/10519333?hl=en) — activation et configuration Workspace requises.
- [Accès et rôles des Drive partagés](https://support.google.com/a/users/answer/12380484) — espace et rôles d’équipe.

## Dropbox Business

- [Dossiers d’équipe chiffrés de bout en bout](https://help.dropbox.com/security/encrypted-team-folders) et [chiffrement avancé](https://help.dropbox.com/security/advanced-encryption) — conditions d’offre et de configuration.
- [Recherche OCR](https://help.dropbox.com/view-edit/search?fallback=true) — opt-in et périmètre dépendant du forfait.
- [AI Dash : résumer et poser des questions](https://help.dropbox.com/view-edit/summarize-and-ask-questions-in-dash) et [avis de transition Dash](https://help.dropbox.com/installs/dash-deprecation).
- [Journal d’activité des équipes](https://help.dropbox.com/account-access/view-activity) — profondeur des événements selon le forfait.

## Microsoft OneDrive / SharePoint

- [Portée du chiffrement Microsoft 365](https://learn.microsoft.com/en-us/compliance/assurance/assurance-encryption-for-microsoft-365-services) — chiffrement du service et Customer Key ne constituent pas un chiffrement de bout en bout fourni comme tel.
- [Licences Customer Key et Purview](https://learn.microsoft.com/en-us/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description).
- [OCR SharePoint](https://learn.microsoft.com/en-us/microsoft-365/documentprocessing/ocr?view=o365-worldwide) — traitement selon le périmètre/licence.
- [Copilot dans SharePoint](https://learn.microsoft.com/en-us/sharepoint/ai-in-sharepoint-get-started) — licence Copilot et configuration Microsoft 365 requises.
- [Audit Microsoft Purview](https://learn.microsoft.com/en-us/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description) — rétention et fonctions avancées selon licence.

Les cellules grises restantes concernent uniquement le chiffrement de bout en bout OneDrive et SharePoint dans le périmètre professionnel comparé; le chiffrement au repos ou Customer Key ne remplace pas cette propriété.
