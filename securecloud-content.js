(() => {
  const d = (en, fr) => [en, fr];
  window.SECURECLOUD_CONTENT = {
    hero: {
      tagline: d('Your data. Your workspace. Your security.', 'Vos données. Votre espace. Votre sécurité.'),
      description: d('A secure platform for storage, sharing and collaboration, designed for professionals and organizations. Protect your documents, manage access and put your information to work intelligently.', 'Une plateforme de stockage, de partage et de collaboration sécurisés, conçue pour les professionnels et les organisations. Protégez vos documents, maîtrisez vos accès et exploitez intelligemment vos informations.'),
      primary: d('Discover features', 'Découvrir les fonctionnalités'),
      secondary: d('Contact our team', 'Contacter notre équipe')
    },
    breadcrumb: [d('Home', 'Accueil'), d('Solutions', 'Solutions'), d('SecureCloud', 'SecureCloud')],
    intro: {
      eyebrow: d('A SECURE DIGITAL WORKSPACE', 'UN ESPACE NUMÉRIQUE SÉCURISÉ'),
      title: d('A secure digital workspace designed for your business.', 'Un espace numérique sécurisé, conçu pour vos usages professionnels.'),
      copy: d('AZNAVO SecureCloud brings together document storage, sharing, organization spaces and document workflows in one environment. Give your teams a clear place to work with the access and collaboration settings suited to your organization.', 'AZNAVO SecureCloud réunit le stockage et le partage de documents, les espaces organisationnels et les workflows documentaires. Offrez à vos équipes un espace de travail clair, avec des paramètres d’accès et de collaboration adaptés à votre organisation.')
    },
    benefits: {
      eyebrow: d('DESIGNED FOR PROFESSIONAL WORK', 'PENSÉ POUR LES USAGES PROFESSIONNELS'),
      title: d('More control over the way your teams work with documents.', 'Maîtrisez mieux la façon dont vos équipes travaillent avec leurs documents.'),
      cards: [
        { title: d('Data protection', 'Protection des données'), text: d('Keep document access and sharing within the spaces defined for your organization.', 'Maîtrisez l’accès aux documents et leur partage dans les espaces prévus pour votre organisation.'), image: 'expertise-cybersecurity-3d' },
        { title: d('Secure collaboration', 'Collaboration sécurisée'), text: d('Share information with colleagues and work across personal and organizational spaces.', 'Partagez des informations avec vos équipes dans des espaces personnels ou organisationnels.'), image: 'expertise-network-engineering-3d' },
        { title: d('Flexible organization', 'Organisation flexible'), text: d('Structure files and workspaces around the needs of your teams and activities.', 'Structurez fichiers et espaces selon les besoins de vos équipes et de vos activités.'), image: 'expertise-cloud-infrastructure-3d' },
        { title: d('Document intelligence', 'Intelligence documentaire'), text: d('Bring AI and OCR workflows into document handling where they fit your use case.', 'Intégrez des workflows IA et OCR au traitement documentaire selon votre besoin.') , image: 'expertise-ocr-automation-3d' }
      ]
    },
    security: {
      eyebrow: d('SECURITY & PRIVACY', 'SÉCURITÉ ET CONFIDENTIALITÉ'),
      title: d('Your data, our priority.', 'Vos données, notre priorité.'),
      copy: d('SecureCloud brings document protection together with controlled sharing, access management and activity history.', 'SecureCloud associe la protection des documents au partage contrôlé, à la gestion des accès et à l’historique des activités.'),
      points: [d('Document protection', 'Protection des documents'), d('Managed access and permissions', 'Gestion des accès et des autorisations'), d('Session management', 'Gestion des sessions'), d('Activity history', 'Historique des activités')],
      mechanisms: [
        { name: 'AES-256-GCM', detail: d('Authenticated encryption', 'Chiffrement authentifié') },
        { name: 'RSA-OAEP', detail: d('RSA encryption with OAEP padding', 'Chiffrement RSA avec OAEP') },
        { name: 'TOTP', detail: d('Time-based one-time password authentication', 'Authentification par code temporaire') }
      ],
      flow: {
        title: d('A clearer path from document to authorized sharing.', 'Un parcours clair, du document au partage autorisé.'),
        steps: [d('Document', 'Document'), d('Protection', 'Protection'), d('Secure space', 'Espace sécurisé'), d('Authorized recipient', 'Destinataire autorisé')]
      },
    },
    features: {
      eyebrow: d('PLATFORM CAPABILITIES', 'FONCTIONNALITÉS DE LA PLATEFORME'),
      title: d('One workspace for documents, teams and everyday workflows.', 'Un espace commun pour les documents, les équipes et les workflows du quotidien.'),
      cards: [
        { title: d('File storage', 'Stockage des fichiers'), text: d('Keep working documents organized in a shared cloud workspace.', 'Conservez vos documents de travail dans un espace cloud organisé.'), image: 'expertise-cloud-infrastructure-3d' },
        { title: d('Folder organization', 'Organisation des dossiers'), text: d('Arrange documents to reflect your services, projects and business processes.', 'Organisez vos documents selon vos services, projets et processus métiers.'), image: 'commitment-software-quality' },
        { title: d('Secure sharing', 'Partage sécurisé'), text: d('Share documents with the people and teams who need access.', 'Partagez vos documents avec les personnes et les équipes concernées.'), image: 'expertise-network-engineering-3d' },
        { title: d('Access management', 'Gestion des accès'), text: d('Manage permissions for personal workspaces and organizations.', 'Gérez les autorisations des espaces personnels et des organisations.'), image: 'expertise-cybersecurity-3d' },
        { title: d('Personal spaces', 'Espaces personnels'), text: d('Keep individual files and work separate while retaining collaboration options.', 'Gérez les fichiers individuels tout en conservant des possibilités de partage.'), image: 'commitment-data-protection' },
        { title: d('Organizations and teams', 'Organisations et équipes'), text: d('Bring team members together in shared organizational spaces.', 'Réunissez les membres d’une équipe dans des espaces organisationnels partagés.'), image: 'expertise-software-saas-3d' },
        { title: d('Member invitations', 'Invitations des membres'), text: d('Invite collaborators to join the spaces relevant to their work.', 'Invitez les collaborateurs dans les espaces utiles à leur travail.'), image: 'commitment-continuous-innovation' },
        { title: d('AI-assisted workflows', 'Workflows assistés par l’IA'), text: d('Explore AI-supported document workflows with our team for your use case.', 'Étudiez avec notre équipe les workflows documentaires assistés par l’IA adaptés à votre besoin.'), image: 'expertise-artificial-intelligence-3d' },
        { title: d('OCR and document processing', 'OCR et traitement documentaire'), text: d('Discuss recognition and information extraction capabilities for your documents.', 'Échangez sur les possibilités de reconnaissance et d’extraction d’informations de vos documents.'), image: 'expertise-ocr-automation-3d' },
        { title: d('Activity history', 'Historique des activités'), text: d('Review activity information available for spaces and document workflows.', 'Consultez les informations d’activité disponibles pour les espaces et workflows documentaires.'), image: 'commitment-scalability' }
      ]
    },
    spaces: {
      eyebrow: d('PERSONAL & ORGANIZATIONAL SPACES', 'ESPACES PERSONNELS ET ORGANISATIONNELS'),
      title: d('The right space for each way of working.', 'Un espace adapté à chaque façon de travailler.'),
      personalTitle: d('Personal space', 'Espace personnel'),
      personalCopy: d('Manage individual documents, organize files and decide how you share them.', 'Gérez vos documents individuels, organisez vos fichiers et choisissez comment les partager.'),
      orgTitle: d('Organizations', 'Organisations'),
      orgCopy: d('Bring members together, invite collaborators and manage access through organization roles.', 'Réunissez les membres, invitez des collaborateurs et gérez les accès à l’aide des rôles de l’organisation.'),
      roles: d('Owner · Admin · Collaborator — role permissions depend on the organization’s configuration.', 'Owner · Admin · Collaborator — les autorisations associées dépendent de la configuration de l’organisation.'),
      imageAlt: d('A SecureCloud workspace connecting users, personal folders, shared documents and protected access', 'Un espace SecureCloud reliant utilisateurs, dossiers personnels, documents partagés et accès protégés'),
      roleDescriptions: [
        { name: 'Owner', detail: d('Organization owner', 'Propriétaire de l’organisation') },
        { name: 'Admin', detail: d('Organization administrator', 'Administrateur de l’organisation') },
        { name: 'Collaborator', detail: d('Invited team member', 'Membre invité de l’équipe') }
      ],
      roleScope: d('Available actions depend on the permissions configured for each organization role.', 'Les actions accessibles dépendent des autorisations définies pour chaque rôle de l’organisation.')
    },
    ai: {
      eyebrow: d('AI & OCR', 'IA & OCR'),
      title: d('Unlock more value from your documents.', 'Donnez une nouvelle dimension à vos documents.'),
      copy: d('Bring document recognition, information extraction and AI-supported workflows into the way your teams manage business documents.', 'Intégrez la reconnaissance documentaire, l’extraction d’informations et des workflows assistés par l’IA à la gestion documentaire de vos équipes.'),
      points: [d('Optical character recognition', 'Reconnaissance optique de caractères'), d('Document information extraction', 'Extraction d’informations documentaires'), d('AI-supported workflows', 'Workflows assistés par l’IA')],
      imageAlt: d('Photorealistic AI processor and digital document visualization', 'Visualisation photoréaliste d’un processeur IA et de documents numériques')
    },
    audiences: {
      eyebrow: d('SECURECLOUD FOR PROFESSIONALS', 'SECURECLOUD POUR LES PROFESSIONNELS'),
      title: d('Support document work across your organization.', 'Accompagnez les usages documentaires de votre organisation.'),
      cards: [
        { title: d('Businesses & SMEs', 'Entreprises et PME'), text: d('Organize company documents and make team sharing easier.', 'Organisez les documents de l’entreprise et facilitez le partage en équipe.'), image: 'industry-enterprise' },
        { title: d('Legal practices', 'Cabinets juridiques'), text: d('Structure files and manage document access across case work.', 'Structurez les dossiers et maîtrisez les accès aux documents des affaires.'), image: 'industry-legal' },
        { title: d('Accounting teams', 'Équipes comptables'), text: d('Support document exchange and shared administrative workflows.', 'Facilitez les échanges documentaires et les workflows administratifs.'), image: 'industry-accounting' },
        { title: d('Administrative teams', 'Équipes administratives'), text: d('Bring shared documents and everyday processes into one workspace.', 'Réunissez documents partagés et processus quotidiens dans un espace de travail.'), image: 'industry-training' },
        { title: d('Organizations', 'Organisations'), text: d('Coordinate members and document spaces across teams.', 'Coordonnez membres et espaces documentaires entre les équipes.'), image: 'industry-network' }
      ]
    },
    offer: {
      eyebrow: d('PLANS & CONFIGURATION', 'OFFRES ET CONFIGURATION'),
      title: d('A SecureCloud offer shaped around your needs.', 'Une offre SecureCloud adaptée à vos besoins.'),
      copy: d('Discover a SecureCloud offer tailored to your organization’s size and needs for storage, collaboration and document intelligence. Our team will help you choose the configuration that fits the way you work.', 'Découvrez une offre SecureCloud adaptée à la taille de votre organisation et à vos besoins de stockage, de collaboration et d’intelligence documentaire. Notre équipe vous accompagne dans le choix d’une configuration adaptée à vos usages.'),
      button: d('Discover SecureCloud offers', 'D\u00e9couvrir les offres SecureCloud')
    },
    why: {
      eyebrow: d('WHY SECURECLOUD', 'POURQUOI SECURECLOUD'),
      title: d('Protect your documents. Simplify collaboration.', 'Prot\u00e9gez vos documents. Simplifiez votre collaboration.'),
      copy: d('Bring document protection, collaboration and organization workflows together in a workspace designed for business use.', 'Réunissez protection documentaire, collaboration et organisation des workflows dans un espace conçu pour les usages professionnels.'),
      cards: [
        { title: d('Document protection & access control', 'Protection documentaire et maîtrise des accès'), text: d('Organize document access around the spaces and permissions used by your organization.', 'Structurez l’accès aux documents selon les espaces et autorisations de votre organisation.'), icon: 3 },
        { title: d('Secure collaboration', 'Collaboration sécurisée'), text: d('Share and work with documents in the spaces created for your teams.', 'Partagez et utilisez vos documents dans les espaces prévus pour vos équipes.'), icon: 2 },
        { title: d('Personal & organizational spaces', 'Espaces personnels et organisations'), text: d('Keep individual and team document work clearly organized.', 'Organisez clairement les documents individuels et ceux de vos équipes.'), icon: 0 },
        { title: d('Document intelligence', 'Intelligence documentaire'), text: d('Connect OCR, information extraction and AI-supported workflows to document work.', 'Associez OCR, extraction d’informations et workflows assistés par l’IA à vos usages documentaires.'), icon: 4 }
      ]
    },
    final: {
      eyebrow: d('AZNAVO SECURECLOUD', 'AZNAVO SECURECLOUD'),
      title: d('Discover a smarter way to protect and use your data.', 'Découvrez une nouvelle manière de protéger et d’exploiter vos données.'),
      copy: d('Talk with our team about the right SecureCloud setup for your organization.', 'Échangez avec notre équipe sur la configuration SecureCloud adaptée à votre organisation.'),
      primary: d('Request a demo', 'Demander une démonstration'),
      secondary: d('Contact our team', 'Contacter notre équipe')
    }
  };
})();
