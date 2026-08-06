// ================================================================
// GemTrace — Role Configuration (Strictly Relevant Navigation Tabs)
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
  Briefcase,
  MessageSquare,
  FileCheck2,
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
  color: string;
  colorHex: string;
  colorLight: string;
  colorBorder: string;
  gradient: string;
  description: string;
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
      { label: 'Gem Store',       path: '/marketplace',         icon: Store },
      { label: 'Messages',        path: '/messages',            icon: MessageSquare },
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
      { label: 'Overview',       path: '/dashboard/gem-lab', icon: LayoutDashboard },
      { label: 'Certifications', path: '/stones',            icon: FileCheck2 },
      { label: 'Messages',       path: '/messages',          icon: MessageSquare },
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
      { label: 'Overview',     path: '/dashboard/trader', icon: LayoutDashboard },
      { label: 'Gem Store',    path: '/marketplace',      icon: Store },
      { label: 'My Portfolio', path: '/stones',           icon: Briefcase },
      { label: 'Messages',     path: '/messages',          icon: MessageSquare },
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
      { label: 'Linked Stones', path: '/stones',             icon: Gem },
      { label: 'Gem Store',     path: '/marketplace',        icon: Store },
      { label: 'Messages',      path: '/messages',          icon: MessageSquare },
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
      { label: 'Stone Processing',  path: '/stones',           icon: Scissors },
      { label: 'Messages',          path: '/messages',          icon: MessageSquare },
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
      { label: 'Overview',   path: '/dashboard/retailer', icon: LayoutDashboard },
      { label: 'Gem Store',  path: '/marketplace',        icon: Store },
      { label: 'Messages',   path: '/messages',          icon: MessageSquare },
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
      { label: 'Overview',       path: '/dashboard/treater', icon: LayoutDashboard },
      { label: 'Treatments',     path: '/stones',            icon: FlaskConical },
      { label: 'Messages',       path: '/messages',          icon: MessageSquare },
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
      { label: 'Messages',          path: '/messages',            icon: MessageSquare },
    ],
  },
};
