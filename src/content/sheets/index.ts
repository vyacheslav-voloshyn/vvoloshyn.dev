export const SHEET_SLUGS = [
  'be-fit-prg',
  'pulmonology',
  'movecleanmafia',
  'prusa-connect',
  'connect-farm',
  'connect-local',
  'pujdu',
  'elections',
  'live-sports',
] as const;
export type SheetSlug = (typeof SHEET_SLUGS)[number];
