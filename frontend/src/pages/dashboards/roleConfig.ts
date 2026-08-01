// ================================================================
// GemTrace — Role Configuration
// Central registry for all role UI themes, nav items, and metadata
// ================================================================

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  disabled?: boolean;
}

export interface RoleConfig {
  label: string;
  icon: string;
  color: string;        // Primary accent (text/borders)
  colorHex: string;     // Raw hex for opacity usage
  colorLight: string;   // Light bg for tinted surfaces
  colorBorder: string;  // Subtle border color
  gradient: string;     // Hero gradient
  description: string;  // One-liner for role badge
  navItems: NavItem[];
}

export const ROLE_ROUTE_MAP: Record<string, string> = {
  MINER:      '/dashboard/miner',
  GEM_LAB:    '/dashboard/gem-lab',
  TRADER:     '/dashboard/trader',
  JEWELLER:   '/dashboard/jeweller',
  CUTTER:     '/dashboard/cutter',
  RETAILER:   '/dashboard/retailer',
  TREATER:    '/dashboard/treater',
  WATCHMAKER: '/dashboard/watchmaker',
};

export const ROLE_CONFIGS: Record<string, RoleConfig> = {
  MINER: {
    label: 'Miner',
    icon: '⛏️',
    color: '#B45309',
    colorHex: 'B45309',
    colorLight: '#FFFBEB',
    colorBorder: '#FDE68A',
    gradient: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
    description: 'Origin & Registration',
    navItems: [
      { label: 'Overview',        path: '/dashboard/miner',     icon: '▤' },
      { label: 'My Stones',       path: '/stones',              icon: '💎' },
      { label: 'Register Stone',  path: '/stones/new/info',     icon: '＋' },
      { label: 'Origin Records',  path: '#',                    icon: '📜', disabled: true },
    ],
  },

  GEM_LAB: {
    label: 'Gem Lab',
    icon: '🔬',
    color: '#0E7490',
    colorHex: '0E7490',
    colorLight: '#ECFEFF',
    colorBorder: '#A5F3FC',
    gradient: 'linear-gradient(135deg, #164E63 0%, #0891B2 50%, #06B6D4 100%)',
    description: 'Certification & Analysis',
    navItems: [
      { label: 'Overview',           path: '/dashboard/gem-lab', icon: '▤' },
      { label: 'Certification Queue',path: '#',                  icon: '📋', disabled: true },
      { label: 'Issued Reports',     path: '#',                  icon: '📄', disabled: true },
      { label: 'My Stones',          path: '/stones',            icon: '💎' },
    ],
  },

  TRADER: {
    label: 'Trader',
    icon: '🤝',
    color: '#7C3AED',
    colorHex: '7C3AED',
    colorLight: '#F5F3FF',
    colorBorder: '#DDD6FE',
    gradient: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #8B5CF6 100%)',
    description: 'Trade & Transfer',
    navItems: [
      { label: 'Overview',         path: '/dashboard/trader', icon: '▤' },
      { label: 'Gem Store',        path: '/marketplace',      icon: '🏪' },
      { label: 'My Portfolio',     path: '/stones',           icon: '💼' },
      { label: 'Transfer History', path: '#',                 icon: '↔️', disabled: true },
    ],
  },

  JEWELLER: {
    label: 'Jeweller',
    icon: '💍',
    color: '#BE185D',
    colorHex: 'BE185D',
    colorLight: '#FFF1F2',
    colorBorder: '#FECDD3',
    gradient: 'linear-gradient(135deg, #881337 0%, #BE185D 50%, #DB2777 100%)',
    description: 'Jewellery Creation',
    navItems: [
      { label: 'Overview',      path: '/dashboard/jeweller', icon: '▤' },
      { label: 'My Pieces',     path: '#',                   icon: '💍', disabled: true },
      { label: 'Create Piece',  path: '#',                   icon: '＋', disabled: true },
      { label: 'Linked Stones', path: '/stones',             icon: '💎' },
    ],
  },

  CUTTER: {
    label: 'Cutter',
    icon: '✂️',
    color: '#1D4ED8',
    colorHex: '1D4ED8',
    colorLight: '#EFF6FF',
    colorBorder: '#BFDBFE',
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 50%, #2563EB 100%)',
    description: 'Cutting & Processing',
    navItems: [
      { label: 'Overview',          path: '/dashboard/cutter', icon: '▤' },
      { label: 'Processing Queue',  path: '#',                 icon: '📋', disabled: true },
      { label: 'Cutting Events',    path: '#',                 icon: '✂️', disabled: true },
      { label: 'Stone Splits',      path: '#',                 icon: '⚡', disabled: true },
    ],
  },

  RETAILER: {
    label: 'Retailer',
    icon: '🏪',
    color: '#059669',
    colorHex: '059669',
    colorLight: '#ECFDF5',
    colorBorder: '#A7F3D0',
    gradient: 'linear-gradient(135deg, #064E3B 0%, #059669 50%, #10B981 100%)',
    description: 'Retail & Consumer',
    navItems: [
      { label: 'Overview',         path: '/dashboard/retailer', icon: '▤' },
      { label: 'Listed Items',     path: '#',                   icon: '🏷️', disabled: true },
      { label: 'QR Codes',         path: '#',                   icon: '📱', disabled: true },
      { label: 'Consumer Preview', path: '#',                   icon: '👁️', disabled: true },
    ],
  },

  TREATER: {
    label: 'Treater',
    icon: '🧪',
    color: '#6D28D9',
    colorHex: '6D28D9',
    colorLight: '#F5F3FF',
    colorBorder: '#DDD6FE',
    gradient: 'linear-gradient(135deg, #4C1D95 0%, #6D28D9 50%, #7C3AED 100%)',
    description: 'Treatment Declaration',
    navItems: [
      { label: 'Overview',          path: '/dashboard/treater', icon: '▤' },
      { label: 'Treatment Queue',   path: '#',                  icon: '📋', disabled: true },
      { label: 'Treatment Records', path: '#',                  icon: '📄', disabled: true },
      { label: 'My Stones',         path: '/stones',            icon: '💎' },
    ],
  },

  WATCHMAKER: {
    label: 'Watchmaker',
    icon: '⌚',
    color: '#374151',
    colorHex: '374151',
    colorLight: '#F3F4F6',
    colorBorder: '#D1D5DB',
    gradient: 'linear-gradient(135deg, #111827 0%, #374151 50%, #4B5563 100%)',
    description: 'Watch Assembly',
    navItems: [
      { label: 'Overview',          path: '/dashboard/watchmaker', icon: '▤' },
      { label: 'Component Library', path: '/stones',               icon: '🔧' },
      { label: 'Assembled Watches', path: '#',                     icon: '⌚', disabled: true },
      { label: 'Assembly Queue',    path: '#',                     icon: '📋', disabled: true },
    ],
  },
};
