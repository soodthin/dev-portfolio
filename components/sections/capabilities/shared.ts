import type { Translations } from '@/lib/i18n';
import type { SkillCategory, SkillItem } from '@/types/portfolio';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type ProjectFilterKey =
  | 'all'
  | 'bw-industrial'
  | 'flexiconnect'
  | 'saigon-savory'
  | 'dev-portfolio';

export interface ProjectFilterOption {
  key: ProjectFilterKey;
  labelEn: string;
  labelVi: string;
  matchTokens: string[];
}

export const PROJECT_FILTERS: ProjectFilterOption[] = [
  { key: 'all', labelEn: 'All', labelVi: 'Tất cả', matchTokens: [] },
  {
    key: 'bw-industrial',
    labelEn: 'BW Industrial',
    labelVi: 'BW Industrial',
    matchTokens: ['bw industrial', 'bwid'],
  },
  {
    key: 'flexiconnect',
    labelEn: 'FlexiConnect Web',
    labelVi: 'FlexiConnect Web',
    matchTokens: ['flexiconnect'],
  },
  {
    key: 'saigon-savory',
    labelEn: 'Saigon Savory App',
    labelVi: 'Saigon Savory App',
    matchTokens: ['saigon savory'],
  },
  {
    key: 'dev-portfolio',
    labelEn: 'Dev Portfolio',
    labelVi: 'Dev Portfolio',
    matchTokens: ['dev portfolio', 'soodfolio'],
  },
];

export function skillMatchesFilter(skill: SkillItem, filter: ProjectFilterOption): boolean {
  if (filter.key === 'all') return true;
  if (!skill.contexts || skill.contexts.length === 0) return false;
  return skill.contexts.some((ctx) => {
    const lower = ctx.label.toLowerCase();
    return filter.matchTokens.some((token) => lower.includes(token));
  });
}

export function getCategoryLabel(
  category: SkillCategory,
  capabilities: Translations['capabilities']
): string {
  switch (category) {
    case 'Languages':
      return capabilities.filterLanguages;
    case 'Frameworks & Platforms':
      return capabilities.filterFrameworks;
    case 'Databases':
      return capabilities.filterDatabases;
    case 'Tools & DevOps':
      return capabilities.filterTools;
    case 'AI-Assisted Engineering':
      return capabilities.filterAi;
    default:
      return category;
  }
}
