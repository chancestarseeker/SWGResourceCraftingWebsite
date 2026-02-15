export interface ProfessionMeta {
  displayName: string;
  legacyNames: string[];
  wikiUrl: string;
  wikiPages: { name: string; url: string }[];
  description: string;
  color: { gradient: string; border: string; accent: string };
}

const WIKI_BASE = 'https://swgr.org/wiki';

export const PROFESSION_META: Record<string, ProfessionMeta> = {
  'Trader - Structures': {
    displayName: 'Trader - Structures',
    legacyNames: ['Architect', 'Shipwright'],
    wikiUrl: `${WIKI_BASE}/crafting/`,
    wikiPages: [
      { name: 'Architect', url: `${WIKI_BASE}/architect/` },
      { name: 'Shipwright', url: `${WIKI_BASE}/shipwright/` },
      { name: 'Artisan', url: `${WIKI_BASE}/artisan/` },
    ],
    description: 'Craft structures, harvesters, ships, furniture, droids, survey tools, and decorations.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(120,53,15,0.5), rgba(146,64,14,0.3))',
      border: 'rgba(180,83,9,0.5)',
      accent: '#f59e0b',
    },
  },
  'Trader - Domestic': {
    displayName: 'Trader - Domestic',
    legacyNames: ['Chef', 'Tailor', 'Medic'],
    wikiUrl: `${WIKI_BASE}/crafting/`,
    wikiPages: [
      { name: 'Chef', url: `${WIKI_BASE}/chef/` },
      { name: 'Tailor', url: `${WIKI_BASE}/tailor/` },
      { name: 'Artisan', url: `${WIKI_BASE}/artisan/` },
    ],
    description: 'Craft food, drinks, clothing, armor padding, medical supplies, and jewelry.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(6,78,59,0.5), rgba(6,95,70,0.3))',
      border: 'rgba(4,120,87,0.5)',
      accent: '#10b981',
    },
  },
  'Trader - Munitions': {
    displayName: 'Trader - Munitions',
    legacyNames: ['Weaponsmith', 'Armorsmith'],
    wikiUrl: `${WIKI_BASE}/crafting/`,
    wikiPages: [
      { name: 'Weaponsmith', url: `${WIKI_BASE}/weaponsmith/` },
      { name: 'Armorsmith', url: `${WIKI_BASE}/armorsmith/` },
      { name: 'Artisan', url: `${WIKI_BASE}/artisan/` },
    ],
    description: 'Craft weapons, armor, weapon components, grenades, and reverse engineer loot.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(127,29,29,0.5), rgba(153,27,27,0.3))',
      border: 'rgba(185,28,28,0.5)',
      accent: '#ef4444',
    },
  },
  'Trader - Engineering': {
    displayName: 'Trader - Engineering',
    legacyNames: ['Droid Engineer', 'Bio-Engineer'],
    wikiUrl: `${WIKI_BASE}/crafting/`,
    wikiPages: [
      { name: 'Droid Engineer', url: `${WIKI_BASE}/droid_engineer/` },
      { name: 'Bio-Engineer', url: `${WIKI_BASE}/bio-engineer/` },
      { name: 'Artisan', url: `${WIKI_BASE}/artisan/` },
    ],
    description: 'Craft droids, droid components, cybernetics, vehicles, and bio-engineered creatures.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(22,78,99,0.5), rgba(21,94,117,0.3))',
      border: 'rgba(14,116,144,0.5)',
      accent: '#06b6d4',
    },
  },
  'Entertainer': {
    displayName: 'Entertainer',
    legacyNames: ['Entertainer'],
    wikiUrl: `${WIKI_BASE}/entertainer/`,
    wikiPages: [
      { name: 'Entertainer', url: `${WIKI_BASE}/entertainer/` },
    ],
    description: 'Craft musical instruments, dancing props, and entertainer equipment.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(88,28,135,0.5), rgba(107,33,168,0.3))',
      border: 'rgba(126,34,206,0.5)',
      accent: '#a855f7',
    },
  },
  'Jedi': {
    displayName: 'Jedi',
    legacyNames: ['Jedi'],
    wikiUrl: `${WIKI_BASE}/jedi/`,
    wikiPages: [
      { name: 'Jedi', url: `${WIKI_BASE}/jedi/` },
    ],
    description: 'Craft lightsabers and Force-imbued equipment.',
    color: {
      gradient: 'linear-gradient(135deg, rgba(30,58,138,0.5), rgba(30,64,175,0.3))',
      border: 'rgba(37,99,235,0.5)',
      accent: '#3b82f6',
    },
  },
};

export const DEFAULT_PROFESSION_META: ProfessionMeta = {
  displayName: 'Unknown',
  legacyNames: [],
  wikiUrl: `${WIKI_BASE}/crafting/`,
  wikiPages: [],
  description: '',
  color: {
    gradient: 'linear-gradient(135deg, #1a2234, #111827)',
    border: '#243049',
    accent: '#6b7280',
  },
};

// Wiki URL helpers
export const WIKI_URLS = {
  base: WIKI_BASE,
  crafting: `${WIKI_BASE}/crafting/`,
  craftingResources: `${WIKI_BASE}/crafting_resources/`,
  home: 'https://swgr.org/',
};

// Build a SWGAide schematic link
export function swgaideSchematicUrl(schematicId: number | string): string {
  return `https://swgaide.com/schematics/view.php?server=162&schid=${schematicId}`;
}

// Build a wiki search URL for a schematic name
export function wikiSearchUrl(name: string): string {
  return `https://swgr.org/search/?q=${encodeURIComponent(name)}&t=wiki_page&o=relevance`;
}
