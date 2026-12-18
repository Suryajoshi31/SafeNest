import { AppThemeMode, CheckItem, PriorityLevel, RoomZone } from '@/types/safenest';

export interface Palette {
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  primary: string;
  primarySoft: string;
  primaryInk: string;
  safe: string;
  safeSoft: string;
  safeBorder: string;
  warn: string;
  warnSoft: string;
  warnBorder: string;
  danger: string;
  dangerSoft: string;
  heroBg: string;
  heroSurface: string;
  heroInk: string;
  heroMuted: string;
  tabBg: string;
}

export const Palettes: Record<AppThemeMode, Palette> = {
  light: {
    bg: '#F5F2EB', // Warm Alabaster / Linen
    surface: '#FFFFFF',
    surfaceElevated: '#FDFCF9',
    surfaceMuted: '#ECE8DE',
    border: '#E4DFD3',
    borderStrong: '#CFC8B8',
    ink: '#162420', // Deep Botanical Slate
    inkMuted: '#53645E',
    inkSubtle: '#7F8F89',
    primary: '#0F766E', // Rich Teal
    primarySoft: '#E2F3F0',
    primaryInk: '#FFFFFF',
    safe: '#15803D', // Calming Forest Green
    safeSoft: '#E7F7ED',
    safeBorder: '#9CE0B6',
    warn: '#C25E00', // Warm Terracotta Amber
    warnSoft: '#FFF2E5',
    warnBorder: '#F7C99B',
    danger: '#C81E1E',
    dangerSoft: '#FDE8E8',
    heroBg: '#16302B', // Deep Sanctuary Pine
    heroSurface: '#21423B',
    heroInk: '#F7F5F0',
    heroMuted: '#A7C4BC',
    tabBg: '#FFFFFF',
  },
  dark: {
    bg: '#0C1412', // Midnight Pine Slate (not flat black)
    surface: '#14201D',
    surfaceElevated: '#1B2B27',
    surfaceMuted: '#1E2E2A',
    border: '#253833',
    borderStrong: '#344E47',
    ink: '#F2F5F3',
    inkMuted: '#A1B5AE',
    inkSubtle: '#6E857D',
    primary: '#2DD4BF', // Luminous Mint-Teal
    primarySoft: '#13332F',
    primaryInk: '#091A17',
    safe: '#34D399',
    safeSoft: '#103025',
    safeBorder: '#1E5E46',
    warn: '#F59E0B',
    warnSoft: '#33240D',
    warnBorder: '#664514',
    danger: '#F87171',
    dangerSoft: '#361618',
    heroBg: '#152A25',
    heroSurface: '#1E3A33',
    heroInk: '#F4F7F6',
    heroMuted: '#99B8AE',
    tabBg: '#111C19',
  },
};

export interface RoomMeta {
  id: RoomZone;
  label: string;
  icon: string;
  tint: string;
}

export const ROOMS: RoomMeta[] = [
  { id: 'entryway', label: 'Entryway', icon: 'key-outline', tint: '#0F766E' },
  { id: 'kitchen', label: 'Kitchen', icon: 'flame-outline', tint: '#D95D24' },
  { id: 'living', label: 'Living', icon: 'home-outline', tint: '#2563EB' },
  { id: 'bedroom', label: 'Bedroom', icon: 'bed-outline', tint: '#7C3AED' },
  { id: 'outdoor', label: 'Outdoor', icon: 'car-outline', tint: '#0284C7' },
  { id: 'personal', label: 'Personal', icon: 'heart-outline', tint: '#DB2777' },
];

export function getRoomMeta(room: RoomZone): RoomMeta {
  return ROOMS.find((r) => r.id === room) ?? ROOMS[0];
}

export const ACCENT_COLORS = [
  '#0F766E', // Teal
  '#D95D24', // Burnt Orange
  '#15803D', // Emerald
  '#2563EB', // Cobalt
  '#7C3AED', // Plum
  '#DB2777', // Rose
  '#B45309', // Amber Gold
  '#334155', // Slate
];

export const ICON_CATALOG: { name: string; label: string }[] = [
  { name: 'lock-closed-outline', label: 'Door Lock' },
  { name: 'flame-outline', label: 'Gas / Stove' },
  { name: 'water-outline', label: 'Water Tap' },
  { name: 'flash-outline', label: 'Power / Plug' },
  { name: 'grid-outline', label: 'Windows' },
  { name: 'car-outline', label: 'Car' },
  { name: 'key-outline', label: 'Keys' },
  { name: 'thermometer-outline', label: 'Heater / AC' },
  { name: 'shirt-outline', label: 'Iron' },
  { name: 'bulb-outline', label: 'Lights' },
  { name: 'paw-outline', label: 'Pet' },
  { name: 'medkit-outline', label: 'Medicine' },
  { name: 'leaf-outline', label: 'Plants' },
  { name: 'shield-checkmark-outline', label: 'Alarm' },
  { name: 'tv-outline', label: 'TV / Screen' },
  { name: 'cafe-outline', label: 'Coffee Maker' },
  { name: 'battery-charging-outline', label: 'Charger' },
  { name: 'snow-outline', label: 'Fridge' },
  { name: 'wallet-outline', label: 'Wallet' },
  { name: 'phone-portrait-outline', label: 'Phone' },
  { name: 'sunny-outline', label: 'Balcony' },
  { name: 'bicycle-outline', label: 'Bike / Gate' },
  { name: 'rainy-outline', label: 'Washer' },
  { name: 'home-outline', label: 'Home' },
];

export interface CheckTemplate {
  title: string;
  room: RoomZone;
  priority: PriorityLevel;
  icon: string;
  color: string;
  promptHint: string;
}

export const CHECK_TEMPLATES: CheckTemplate[] = [
  {
    title: 'Main front door locked',
    room: 'entryway',
    priority: 'critical',
    icon: 'lock-closed-outline',
    color: '#0F766E',
    promptHint: 'Double-turned deadbolt & tested handle',
  },
  {
    title: 'Gas stove & regulator off',
    room: 'kitchen',
    priority: 'critical',
    icon: 'flame-outline',
    color: '#D95D24',
    promptHint: 'All knobs vertical & gas valve closed',
  },
  {
    title: 'Windows & balcony latched',
    room: 'living',
    priority: 'critical',
    icon: 'grid-outline',
    color: '#2563EB',
    promptHint: 'All sliding locks clicked shut',
  },
  {
    title: 'Iron & heater unplugged',
    room: 'bedroom',
    priority: 'critical',
    icon: 'flash-outline',
    color: '#B45309',
    promptHint: 'Switch off and plug pulled from socket',
  },
  {
    title: 'Water taps & geyser off',
    room: 'kitchen',
    priority: 'routine',
    icon: 'water-outline',
    color: '#0284C7',
    promptHint: 'No dripping taps & water heater off',
  },
  {
    title: 'Car & main gate locked',
    room: 'outdoor',
    priority: 'routine',
    icon: 'car-outline',
    color: '#334155',
    promptHint: 'Mirrors folded & gate latch secured',
  },
  {
    title: 'Lights & AC switched off',
    room: 'living',
    priority: 'routine',
    icon: 'bulb-outline',
    color: '#7C3AED',
    promptHint: 'Living room and bedroom power off',
  },
  {
    title: 'Fed the pet & fresh water',
    room: 'personal',
    priority: 'routine',
    icon: 'paw-outline',
    color: '#DB2777',
    promptHint: 'Bowl filled and clean water left out',
  },
  {
    title: 'Took daily medicine',
    room: 'personal',
    priority: 'routine',
    icon: 'medkit-outline',
    color: '#15803D',
    promptHint: 'Taken with water',
  },
  {
    title: 'Keys, wallet & phone packed',
    room: 'entryway',
    priority: 'routine',
    icon: 'key-outline',
    color: '#0F766E',
    promptHint: 'In pocket or bag before stepping out',
  },
];

export function createDefaultItems(): CheckItem[] {
  const now = Date.now();
  return CHECK_TEMPLATES.slice(0, 6).map((tpl, idx) => ({
    id: `default-${idx + 1}`,
    title: tpl.title,
    room: tpl.room,
    priority: tpl.priority,
    icon: tpl.icon,
    color: tpl.color,
    promptHint: tpl.promptHint,
    isChecked: false,
    createdAt: now - (6 - idx) * 1000,
  }));
}
