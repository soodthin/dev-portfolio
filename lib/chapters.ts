export type ChapterId =
  | 'summary'
  | 'experience'
  | 'works'
  | 'skills'
  | 'education'
  | 'contact';

export type AnchorOffsetMode = 'project' | 'header';

export interface ChapterDefinition {
  id: ChapterId;
  number: string;
  labelEn: string;
  labelVi: string;
  headerLabelEn: string;
  headerLabelVi: string;
  offset: number;
  offsetMode?: AnchorOffsetMode;
}

export interface AnchorEntry {
  selector: string;
  offset: number;
  offsetMode?: AnchorOffsetMode;
}

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'summary',
    number: '01',
    labelEn: 'Summary',
    labelVi: 'Tổng quan',
    headerLabelEn: 'Summary',
    headerLabelVi: 'Tổng quan',
    offset: 0,
  },
  {
    id: 'experience',
    number: '02',
    labelEn: 'Experience',
    labelVi: 'Kinh nghiệm',
    headerLabelEn: 'BW Industrial',
    headerLabelVi: 'BW Industrial',
    offset: -24,
  },
  {
    id: 'works',
    number: '03',
    labelEn: 'Projects',
    labelVi: 'Dự án',
    headerLabelEn: 'Projects',
    headerLabelVi: 'Dự án',
    offset: -92,
    offsetMode: 'project',
  },
  {
    id: 'skills',
    number: '04',
    labelEn: 'Capabilities',
    labelVi: 'Năng lực',
    headerLabelEn: 'Technical Matrix',
    headerLabelVi: 'Ma trận Công nghệ',
    offset: -44,
  },
  {
    id: 'education',
    number: '05',
    labelEn: 'Education',
    labelVi: 'Học vấn',
    headerLabelEn: 'Education',
    headerLabelVi: 'Học vấn',
    offset: -64,
    offsetMode: 'header',
  },
  {
    id: 'contact',
    number: '06',
    labelEn: 'Contact',
    labelVi: 'Liên hệ',
    headerLabelEn: 'Contact',
    headerLabelVi: 'Liên hệ',
    offset: -20,
  },
] as const;

export const CHAPTER_MAP: Record<ChapterId, ChapterDefinition> = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter])
) as Record<ChapterId, ChapterDefinition>;

export const TRACKED_SECTION_IDS: readonly ChapterId[] = CHAPTERS.map((chapter) => chapter.id);

function toAnchorEntry(chapter: ChapterDefinition, selectorOverride?: string): AnchorEntry {
  return chapter.offsetMode !== undefined
    ? {
        selector: selectorOverride ?? `#${chapter.id}`,
        offset: chapter.offset,
        offsetMode: chapter.offsetMode,
      }
    : {
        selector: selectorOverride ?? `#${chapter.id}`,
        offset: chapter.offset,
      };
}

const WORKS_CHAPTER = CHAPTER_MAP.works;

const PROJECT_ANCHORS: readonly AnchorEntry[] = [
  toAnchorEntry(WORKS_CHAPTER, '#project-01'),
  toAnchorEntry(WORKS_CHAPTER, '#project-02'),
  toAnchorEntry(WORKS_CHAPTER, '#project-03'),
];

export const SNAP_ANCHORS: readonly AnchorEntry[] = [
  toAnchorEntry(CHAPTER_MAP.summary),
  toAnchorEntry(CHAPTER_MAP.experience),
  ...PROJECT_ANCHORS,
  toAnchorEntry(CHAPTER_MAP.skills),
  toAnchorEntry(CHAPTER_MAP.education),
  toAnchorEntry(CHAPTER_MAP.contact),
];

export const JUMP_ALIAS_MAP: Record<string, AnchorEntry> = {
  '#summary': toAnchorEntry(CHAPTER_MAP.summary),
  '#experience': toAnchorEntry(CHAPTER_MAP.experience),
  '#works': PROJECT_ANCHORS[0],
  '#project-01': PROJECT_ANCHORS[0],
  '#project-02': PROJECT_ANCHORS[1],
  '#project-03': PROJECT_ANCHORS[2],
  '#skills': toAnchorEntry(CHAPTER_MAP.skills),
  '#education': toAnchorEntry(CHAPTER_MAP.education),
  '#contact': toAnchorEntry(CHAPTER_MAP.contact),
};
