// ================================================================
// GemTrace — Role Configuration (Lucide Icons + Greyscale Theme)
// Central registry for all role UI themes, nav items, and metadata
// ================================================================

import {
  Pickaxe,
  Microscope,
  Handshake,
  Sparkles,
  Scissors,
  Store,
  FlaskConical,
  Watch,
  LayoutDashboard,
  Gem,
  Plus,
  ScrollText,
  ClipboardList,
  FileText,
  Briefcase,
  ArrowLeftRight,
  Smartphone,
  Eye,
  Zap,
  Wrench,
  LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  disabled?: boolean;
}

export interface RoleConfig {
  label: string;
  icon: LucideIcon;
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

const MONO_GRADIENT = 'linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)';
const MONO_COLOR = '#18181B';
const MONO_HEX = '18181B';
const MONO_LIGHT = '#F4F4F5';
const MONO_BORDER = '#E4E4E7';

export const ROLE_CONFIGS: Record<string, RoleConfig> = {
  MINER: {
    label: 'Miner',
    icon: Pickaxe,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Origin & Registration Hub',
    navItems: [
      { label: 'Overview',        path: '/dashboard/miner',     icon: LayoutDashboard },
      { label: 'My Stones',       path: '/stones',              icon: Gem },
      { label: 'Register Stone',  path: '/stones/new/info',     icon: Plus },
      { label: 'Origin Records',  path: '#',                    icon: ScrollText, disabled: true },
    ],
  },

  GEM_LAB: {
    label: 'Gem Lab',
    icon: Microscope,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Certification & Scientific Analysis',
    navItems: [
      { label: 'Overview',           path: '/dashboard/gem-lab', icon: LayoutDashboard },
      { label: 'Certification Queue',path: '#',                  icon: ClipboardList, disabled: true },
      { label: 'Issued Reports',     path: '#',                  icon: FileText, disabled: true },
      { label: 'My Stones',          path: '/stones',            icon: Gem },
    ],
  },

  TRADER: {
    label: 'Trader',
    icon: Handshake,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Trading & Custody Management',
    navItems: [
      { label: 'Overview',         path: '/dashboard/trader', icon: LayoutDashboard },
      { label: 'Gem Store',        path: '/marketplace',      icon: Store },
      { label: 'My Portfolio',     path: '/stones',           icon: Briefcase },
      { label: 'Transfer History', path: '#',                 icon: ArrowLeftRight, disabled: true },
    ],
  },

  JEWELLER: {
    label: 'Jeweller',
    icon: Sparkles,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Jewellery Assembly & Design',
    navItems: [
      { label: 'Overview',      path: '/dashboard/jeweller', icon: LayoutDashboard },
      { label: 'My Pieces',     path: '#',                   icon: Sparkles, disabled: true },
      { label: 'Create Piece',  path: '#',                   icon: Plus, disabled: true },
      { label: 'Linked Stones', path: '/stones',             icon: Gem },
    ],
  },

  CUTTER: {
    label: 'Cutter',
    icon: Scissors,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Cutting, Polishing & Splitting',
    navItems: [
      { label: 'Overview',          path: '/dashboard/cutter', icon: LayoutDashboard },
      { label: 'Processing Queue',  path: '#',                 icon: ClipboardList, disabled: true },
      { label: 'Cutting Events',    path: '#',                 icon: Scissors, disabled: true },
      { label: 'Stone Splits',      path: '#',                 icon: Zap, disabled: true },
    ],
  },

  RETAILER: {
    label: 'Retailer',
    icon: Store,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Consumer QR & Storytelling',
    navItems: [
      { label: 'Overview',         path: '/dashboard/retailer', icon: LayoutDashboard },
      { label: 'Listed Items',     path: '#',                   icon: Store, disabled: true },
      { label: 'QR Codes',         path: '#',                   icon: Smartphone, disabled: true },
      { label: 'Consumer Preview', path: '#',                   icon: Eye, disabled: true },
    ],
  },

  TREATER: {
    label: 'Treater',
    icon: FlaskConical,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Treatment & Enhancement Disclosure',
    navItems: [
      { label: 'Overview',          path: '/dashboard/treater', icon: LayoutDashboard },
      { label: 'Treatment Queue',   path: '#',                  icon: ClipboardList, disabled: true },
      { label: 'Treatment Records', path: '#',                  icon: FileText, disabled: true },
      { label: 'My Stones',         path: '/stones',            icon: Gem },
    ],
  },

  WATCHMAKER: {
    label: 'Watchmaker',
    icon: Watch,
    color: MONO_COLOR,
    colorHex: MONO_HEX,
    colorLight: MONO_LIGHT,
    colorBorder: MONO_BORDER,
    gradient: MONO_GRADIENT,
    description: 'Watch Component & Assembly Hub',
    navItems: [
      { label: 'Overview',          path: '/dashboard/watchmaker', icon: LayoutDashboard },
      { label: 'Component Library', path: '/stones',               icon: Wrench },
      { label: 'Assembled Watches', path: '#',                     icon: Watch, disabled: true },
      { label: 'Assembly Queue',    path: '#',                     icon: ClipboardList, disabled: true },
    ],
  },
};
