/**
 * Original pixel-art RPG avatars.
 *
 * Each avatar is a grid of characters where:
 *   .  transparent
 *   p  primary costume color
 *   s  secondary costume color
 *   k  skin color
 *   h  hair color
 *   e  eye color
 *   w  white highlight
 *   b  boot brown (#5c4033)
 */

export interface AvatarDefinition {
  id: string;
  name: string;
  emoji: string;          // fallback / tab icon
  primaryColor: string;
  secondaryColor: string;
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  grid: string[];         // rows of pixel chars
}

export const AVATARS: AvatarDefinition[] = [
  {
    id: 'knight',
    name: 'Knight',
    emoji: '🛡️',
    primaryColor: '#3b82f6',
    secondaryColor: '#60a5fa',
    skinColor: '#FDDCB5',
    hairColor: '#6b7280',
    eyeColor: '#1e293b',
    grid: [
      '..hhhh..',
      '.hhhhhh.',
      '.hkekeh.',
      '..kkkk..',
      '.pppppp.',
      '.ppsspp.',
      '..pppp..',
      '...pp...',
      '..p..p..',
      '.bb..bb.',
    ],
  },
  {
    id: 'healer',
    name: 'Healer',
    emoji: '💚',
    primaryColor: '#34d399',
    secondaryColor: '#6ee7b7',
    skinColor: '#D4A574',
    hairColor: '#f59e0b',
    eyeColor: '#1e293b',
    grid: [
      '..hhhh..',
      '.hhhhhh.',
      '.hkekeh.',
      '..kkkk..',
      '.pppppp.',
      '.pwwwpp.',
      '..pppp..',
      '...pp...',
      '..p..p..',
      '.bb..bb.',
    ],
  },
  {
    id: 'mage',
    name: 'Mage',
    emoji: '🔮',
    primaryColor: '#8b5cf6',
    secondaryColor: '#a78bfa',
    skinColor: '#FDDCB5',
    hairColor: '#8b5cf6',
    eyeColor: '#1e293b',
    grid: [
      '....p...',
      '...ppp..',
      '..ppppp.',
      '..pkekp.',
      '...kkkk.',
      '..ssssss',
      '..ssssss',
      '...ss...',
      '..s..s..',
      '.bb..bb.',
    ],
  },
  {
    id: 'ranger',
    name: 'Ranger',
    emoji: '🏹',
    primaryColor: '#65a30d',
    secondaryColor: '#84cc16',
    skinColor: '#8D5524',
    hairColor: '#451a03',
    eyeColor: '#1e293b',
    grid: [
      '..hhhh..',
      '.hhhhhh.',
      '..kekek.',
      '..kkkk..',
      '.pppppp.',
      '.ppsspp.',
      '..pppp..',
      '...pp...',
      '..p..p..',
      '.bb..bb.',
    ],
  },
  {
    id: 'royal',
    name: 'Royal',
    emoji: '👑',
    primaryColor: '#ec4899',
    secondaryColor: '#f472b6',
    skinColor: '#FDDCB5',
    hairColor: '#92400e',
    eyeColor: '#1e293b',
    grid: [
      '.swsws..',
      '..hhhh..',
      '.hhhhhh.',
      '..kekek.',
      '..kkkk..',
      '.pppppp.',
      '.pppppp.',
      '.pppppp.',
      '..p..p..',
      '.ss..ss.',
    ],
  },
  {
    id: 'pirate',
    name: 'Pirate',
    emoji: '🏴‍☠️',
    primaryColor: '#dc2626',
    secondaryColor: '#f87171',
    skinColor: '#D4A574',
    hairColor: '#1c1917',
    eyeColor: '#1e293b',
    grid: [
      '.pppppp.',
      '.pphhhp.',
      '..kekek.',
      '..kkkk..',
      '.ssssss.',
      '.ssssss.',
      '..ssss..',
      '...ss...',
      '..s..s..',
      '.bb..bb.',
    ],
  },
  {
    id: 'robot',
    name: 'Robot',
    emoji: '🤖',
    primaryColor: '#6b7280',
    secondaryColor: '#9ca3af',
    skinColor: '#d1d5db',
    hairColor: '#6b7280',
    eyeColor: '#34d399',
    grid: [
      '..pppp..',
      '.pppppp.',
      '.pekekp.',
      '.pppppp.',
      '.ssssss.',
      '.spssps.',
      '..ssss..',
      '...ss...',
      '..s..s..',
      '.pp..pp.',
    ],
  },
  {
    id: 'neko',
    name: 'Neko',
    emoji: '🐱',
    primaryColor: '#f97316',
    secondaryColor: '#fb923c',
    skinColor: '#fef3c7',
    hairColor: '#f97316',
    eyeColor: '#1e293b',
    grid: [
      'h......h',
      'hh....hh',
      '.hhhhhh.',
      '.hkekeh.',
      '..kkkk..',
      '.ssssss.',
      '.ssssss.',
      '..ssss..',
      '..s..s..',
      '.ss..ss.',
    ],
  },
  {
    id: 'valkyrie',
    name: 'Valkyrie',
    emoji: '⚔️',
    primaryColor: '#0284c7',
    secondaryColor: '#38bdf8',
    skinColor: '#FDDCB5',
    hairColor: '#fbbf24',
    eyeColor: '#1e293b',
    grid: [
      'w.hhhh.w',
      'whhhhhhw',
      '.hkekeh.',
      '.hkkkkh.',
      '.hpppph.',
      '.ppsspp.',
      '..pppp..',
      '.pppppp.',
      '..p..p..',
      '.bb..bb.',
    ],
  },
  {
    id: 'sorceress',
    name: 'Sorceress',
    emoji: '🪄',
    primaryColor: '#9333ea',
    secondaryColor: '#f472b6',
    skinColor: '#F5CBA7',
    hairColor: '#e2e8f0',
    eyeColor: '#312e81',
    grid: [
      '...pp...',
      '..pppp..',
      'pppppppp',
      '.hkekeh.',
      '.hkkkkh.',
      '.hpppph.',
      '..pssp..',
      '.pppppp.',
      '.pppppp.',
      '.bb..bb.',
    ],
  },
  {
    id: 'elf',
    name: 'Druid',
    emoji: '🌿',
    primaryColor: '#16a34a',
    secondaryColor: '#fde047',
    skinColor: '#FDDCB5',
    hairColor: '#c2410c',
    eyeColor: '#1e293b',
    grid: [
      '..hhhh..',
      '.hswwsh.',
      'hhkekehh',
      'hhkkkkhh',
      'h.pppp.h',
      '..pssp..',
      '.pppppp.',
      '.pppppp.',
      '..k..k..',
      '.bb..bb.',
    ],
  },
  {
    id: 'kunoichi',
    name: 'Kunoichi',
    emoji: '🌸',
    primaryColor: '#e11d48',
    secondaryColor: '#fda4af',
    skinColor: '#FDDCB5',
    hairColor: '#18181b',
    eyeColor: '#1e293b',
    grid: [
      '...hh.h.',
      '..hhhhh.',
      '..hsssh.',
      '..hkekh.',
      '...sss..',
      '..pppp..',
      '.ppsspp.',
      '..pppp..',
      '..p..p..',
      '.bb..bb.',
    ],
  },
];

/** Find avatar by id, falls back to knight. */
export function getAvatar(id: string): AvatarDefinition {
  return AVATARS.find(a => a.id === id) ?? AVATARS[0];
}

/** Resolve a single grid character to its actual hex color. */
export function getAvatarColor(avatar: AvatarDefinition, char: string): string | null {
  switch (char) {
    case '.': return null;
    case 'p': return avatar.primaryColor;
    case 's': return avatar.secondaryColor;
    case 'k': return avatar.skinColor;
    case 'h': return avatar.hairColor;
    case 'e': return avatar.eyeColor;
    case 'w': return '#ffffff';
    case 'b': return '#5c4033';
    default:  return null;
  }
}
