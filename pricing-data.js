/* Commercial preview data. Prices are fixed by market and are never FX-converted. */
window.SECURECLOUD_PRICING = {
  currencies: {
    TND: { symbol: 'DT', name: 'Tunisian dinar' },
    EUR: { symbol: '€', name: 'Euro' },
    USD: { symbol: '$', name: 'US dollar' }
  },
  markets: {
    TND: { standard: [19, 190], silver: [49, 490], gold: [89, 890], platinum: [399, 3990] },
    EUR: { standard: [6, 60], silver: [16, 160], gold: [29, 290], platinum: [129, 1290] },
    USD: { standard: [7, 70], silver: [18, 180], gold: [33, 330], platinum: [149, 1490] }
  },
  plans: [
    {
      id: 'standard', icon: 'shield', tone: 'standard', tier: ['Essential Security', 'Sécurité essentielle'],
      name: ['Standard', 'Standard'], tagline: ['A secure foundation for personal document storage.', 'Le socle sécurisé pour stocker vos documents personnels.'],
      highlights: ['storage', 'users', 'personal', 'crypto', 'vault', 'mfa', 'transfer', 'sharing', 'support'],
      featureValues: { storage: '5 GB', users: '1', personal: true, organization: false, crypto: true, vault: true, mfa: true, transfer: true, sharing: 'basic', ocr: false, ocrQuota: null, aiQuota: null, aiSummary: false, intelligence: false, analysis: false, voice: false, members: false, roles: false, support: 'standard' }
    },
    {
      id: 'silver', icon: 'ai', tone: 'silver', tier: ['Smart Productivity', 'Productivité intelligente'],
      name: ['Silver', 'Silver'], tagline: ['Intelligent document workflows for everyday work.', 'Des workflows documentaires intelligents pour vos usages quotidiens.'],
      highlights: ['storage', 'users', 'ocrQuota', 'aiQuota', 'ocr', 'aiSummary', 'intelligence', 'analysis'],
      featureValues: { storage: '200 GB', users: '1', personal: true, organization: false, crypto: true, vault: true, mfa: true, transfer: true, sharing: 'basic', ocr: true, ocrQuota: '300', aiQuota: '100', aiSummary: true, intelligence: true, analysis: 'intelligent', voice: false, members: false, roles: false, support: 'standard' }
    },
    {
      id: 'gold', icon: 'crown', tone: 'gold', tier: ['Professional Intelligence', 'Intelligence professionnelle'],
      name: ['Gold', 'Gold'], tagline: ['Advanced document intelligence for professionals.', 'Une intelligence documentaire avancée pour les professionnels.'],
      highlights: ['storage', 'users', 'ocrQuota', 'aiQuota', 'analysis', 'voice', 'support'],
      featureValues: { storage: '1 TB', users: '1', personal: true, organization: false, crypto: true, vault: true, mfa: true, transfer: true, sharing: 'basic', ocr: true, ocrQuota: '1,500', aiQuota: '500', aiSummary: true, intelligence: true, analysis: 'advanced', voice: true, members: false, roles: false, support: 'priority' }
    },
    {
      id: 'platinum', icon: 'diamond', tone: 'platinum', tier: ['Business Excellence', 'Excellence Business'],
      name: ['Platinum', 'Platinum'], tagline: ['Shared workspaces and administration for business teams.', 'Espaces partagés et administration pour les équipes professionnelles.'],
      highlights: ['storage', 'users', 'organization', 'members', 'roles', 'ocrQuota', 'aiQuota', 'sharing', 'support'],
      featureValues: { storage: '5 TB shared', users: '5 included', personal: true, organization: true, crypto: true, vault: true, mfa: true, transfer: true, sharing: 'collaboration', ocr: true, ocrQuota: '4,000 shared', aiQuota: '1,500 shared', aiSummary: true, intelligence: true, analysis: 'advanced', voice: true, members: true, roles: true, support: 'business' }
    }
  ],
  featureRows: [
    { id: 'storage', key: 'storage' }, { id: 'users', key: 'users' },
    { id: 'personal', key: 'personal' }, { id: 'organization', key: 'organization' },
    { id: 'crypto', key: 'crypto' }, { id: 'vault', key: 'vault' }, { id: 'mfa', key: 'mfa' },
    { id: 'transfer', key: 'transfer' }, { id: 'sharing', key: 'sharing' }, { id: 'ocr', key: 'ocr' },
    { id: 'ocrQuota', key: 'ocrQuota' }, { id: 'aiQuota', key: 'aiQuota' }, { id: 'aiSummary', key: 'aiSummary' },
    { id: 'intelligence', key: 'intelligence' }, { id: 'analysis', key: 'analysis' }, { id: 'voice', key: 'voice' },
    { id: 'members', key: 'members' }, { id: 'roles', key: 'roles' }, { id: 'support', key: 'support' }
  ],
  addons: [
    { id: 'storage100', title: ['+100 GB additional storage', '+100 Go de stockage supplémentaire'], period: 'monthly', prices: { TND: 12, EUR: 4, USD: 5 } },
    { id: 'storage500', title: ['+500 GB additional storage', '+500 Go de stockage supplémentaire'], period: 'monthly', prices: { TND: 45, EUR: 15, USD: 17 } },
    { id: 'ocr500', title: ['+500 OCR processes', '+500 traitements OCR'], period: 'unit', prices: { TND: 19, EUR: 6, USD: 7 } },
    { id: 'ai200', title: ['+200 AI requests', '+200 requêtes IA'], period: 'unit', prices: { TND: 25, EUR: 8, USD: 9 } },
    { id: 'user', title: ['+1 Platinum user', '+1 utilisateur Platinum'], period: 'monthly', prices: { TND: 25, EUR: 8, USD: 9 } },
    { id: 'onboarding', title: ['Training and onboarding', 'Formation et accompagnement initial'], period: 'oneTime', prices: { TND: 250, EUR: 85, USD: 95 } }
  ],
  countryCurrency: {
    TN: 'TND', AT: 'EUR', BE: 'EUR', CY: 'EUR', DE: 'EUR', EE: 'EUR', ES: 'EUR', FI: 'EUR', FR: 'EUR', GR: 'EUR', HR: 'EUR',
    IE: 'EUR', IT: 'EUR', LT: 'EUR', LU: 'EUR', LV: 'EUR', MT: 'EUR', NL: 'EUR', PT: 'EUR', SI: 'EUR', SK: 'EUR'
  }
};
