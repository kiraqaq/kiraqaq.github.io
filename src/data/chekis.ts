import chekisRaw from './chekis.json';
import { MEETINGS, getYearStats } from './meetings';

export type ChekiKind = 'meeting' | 'solo' | 'shukudai';
export type ChekiOrientation = 'portrait' | 'landscape' | 'triptych';

export interface ChekiItem {
  id: string;
  title: string;
  label: string;
  date: string;
  exactDate: boolean;
  displayDate: string;
  year: number;
  month: number;
  city: string;
  venue: string;
  kind: ChekiKind;
  meetingN: number | null;
  pieces: number;
  orientation: ChekiOrientation;
  landscape: boolean;
  triptych: boolean;
  milestone: string | null;
  src: string;
  webp: string;
  gridWebp: string;
  w: number;
  h: number;
  lqip: string;
  tags: string[];
}

export const CHEKIS: ChekiItem[] = chekisRaw as ChekiItem[];

export const TOTAL_CHEKI_CARDS = CHEKIS.length;
export const TOTAL_CHEKI_PIECES = CHEKIS.reduce((sum, c) => sum + c.pieces, 0);

export function getMeetingChekiCount(n: number): number {
  return CHEKIS.filter((c) => c.meetingN === n).reduce((sum, c) => sum + c.pieces, 0);
}

export function normalizeVenue(venue: string, kind?: ChekiKind): string {
  if (kind === 'shukudai') return '宿题 & 御守';
  const v = (venue || '').trim();
  if (!v) return '其他';
  if (v.startsWith('长春乐活 Livehouse')) return '长春乐活 Livehouse';
  if (v === '长春新音浪') return '长春新音浪';
  if (v === '长春音浪') return '长春音浪';
  if (v === '沈阳 DOlive house') return '沈阳 DOlive house';
  if (v === '长春国营') return '长春国营';
  if (v === '长春木西有戏') return '长春木西有戏';
  if (v === '长春运动会') return '长春运动会';
  if (v === '长春 OFF 会') return '长春 OFF 会';
  if (v === '沈阳银河系') return '沈阳银河系';
  if (v === '北京') return '北京';
  if (v === '哈尔滨北青' || v === '哈尔滨') return '哈尔滨';
  if (v.includes('漫展')) return '漫展合集';
  if (v === '沈阳') return '沈阳其他';
  if (v === '长春') return '长春其他';
  return v;
}

export interface VenueStat {
  venue: string;
  city: string;
  chekiPieces: number;
  meetingCount: number;
  coverWebp: string;
  coverLqip: string;
}

const EXCLUDED_VENUES = new Set(['宿题 & 御守', '长春其他', '沈阳其他', '漫展合集', '其他']);

export function getVenueStats(): VenueStat[] {
  const venueMap = new Map<
    string,
    { venue: string; city: string; chekiPieces: number; meetingCount: number; coverWebp: string; coverLqip: string; coverPriority: number }
  >();

  for (const c of CHEKIS) {
    const venue = normalizeVenue(c.venue, c.kind);
    if (EXCLUDED_VENUES.has(venue)) continue;
    const city = c.city === '宿题' || c.city === '周边' ? venue.slice(0, 2) : c.city;
    const existing = venueMap.get(venue);
    const priority = !c.triptych && !c.landscape ? 2 : !c.triptych ? 1 : 0;
    if (existing) {
      existing.chekiPieces += c.pieces;
      if (priority >= existing.coverPriority) {
        existing.coverWebp = c.gridWebp;
        existing.coverLqip = c.lqip;
        existing.coverPriority = priority;
      }
    } else {
      venueMap.set(venue, {
        venue,
        city,
        chekiPieces: c.pieces,
        meetingCount: 0,
        coverWebp: c.gridWebp,
        coverLqip: c.lqip,
        coverPriority: priority,
      });
    }
  }

  for (const m of MEETINGS) {
    const venue = normalizeVenue(m.venue);
    const existing = venueMap.get(venue);
    if (existing) {
      existing.meetingCount += 1;
    }
  }

  return Array.from(venueMap.values())
    .sort((a, b) => {
      const aHas = a.meetingCount > 0 ? 1 : 0;
      const bHas = b.meetingCount > 0 ? 1 : 0;
      if (aHas !== bHas) return bHas - aHas;
      if (b.chekiPieces !== a.chekiPieces) return b.chekiPieces - a.chekiPieces;
      return b.meetingCount - a.meetingCount;
    })
    .map(({ coverPriority: _p, ...rest }) => rest);
}

export function getChekiBreakdown() {
  let meeting = 0;
  let solo = 0;
  let shukudai = 0;
  let portrait = 0;
  let landscape = 0;
  let triptychCards = 0;
  let triptychPieces = 0;

  for (const c of CHEKIS) {
    if (c.kind === 'meeting') meeting += c.pieces;
    else if (c.kind === 'solo') solo += c.pieces;
    else shukudai += c.pieces;

    if (c.orientation === 'portrait') portrait += 1;
    else if (c.orientation === 'landscape') landscape += 1;
    else {
      triptychCards += 1;
      triptychPieces += c.pieces;
    }
  }

  return {
    totalCards: TOTAL_CHEKI_CARDS,
    totalPieces: TOTAL_CHEKI_PIECES,
    meeting,
    solo,
    shukudai,
    portrait,
    landscape,
    triptychCards,
    triptychPieces,
  };
}

export function getChekiCumulativeMonthly() {
  const map = new Map<string, number>();
  for (const c of CHEKIS) {
    const ym = c.date.slice(0, 7);
    map.set(ym, (map.get(ym) ?? 0) + c.pieces);
  }

  const keys: string[] = [];
  let y = 2025;
  let m = 10;
  while (y < 2026 || (y === 2026 && m <= 12)) {
    keys.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }

  let running = 0;
  return keys.map((ym) => {
    const added = map.get(ym) ?? 0;
    running += added;
    return {
      ym,
      label: ym.slice(2).replace('-', '.'),
      added,
      cumulative: running,
    };
  });
}

export function getChekiQuarterStats() {
  const qMap = new Map<string, { label: string; chekis: number; meetings: number }>();
  const ensure = (key: string) => {
    if (!qMap.has(key)) qMap.set(key, { label: key, chekis: 0, meetings: 0 });
    return qMap.get(key)!;
  };

  for (const c of CHEKIS) {
    const q = Math.floor((c.month - 1) / 3) + 1;
    ensure(`${c.year} Q${q}`).chekis += c.pieces;
  }
  for (const m of MEETINGS) {
    const [yr, mo] = m.date.split('-').map(Number);
    const q = Math.floor((mo - 1) / 3) + 1;
    ensure(`${yr} Q${q}`).meetings += 1;
  }

  return Array.from(qMap.values()).sort((a, b) => a.label.localeCompare(b.label));
}

export function getYearChekiSummary(year: number) {
  const base = getYearStats(year);
  const yearItems = CHEKIS.filter((c) => c.year === year);

  const yearChekis = yearItems.reduce((sum, c) => sum + c.pieces, 0);
  const yearMeetingChekis = yearItems
    .filter((c) => c.kind === 'meeting')
    .reduce((sum, c) => sum + c.pieces, 0);
  const yearSoloChekis = yearItems
    .filter((c) => c.kind === 'solo')
    .reduce((sum, c) => sum + c.pieces, 0);
  const yearShukudaiChekis = yearItems
    .filter((c) => c.kind === 'shukudai')
    .reduce((sum, c) => sum + c.pieces, 0);

  const monthly = base.monthly.map((bm) => {
    const chekis = yearItems
      .filter((c) => c.month === bm.month)
      .reduce((sum, c) => sum + c.pieces, 0);
    return {
      month: bm.month,
      meetings: bm.count,
      meetingEvents: bm.events,
      chekis,
    };
  });

  const topChekiMonthEntry = [...monthly].sort((a, b) => b.chekis - a.chekis)[0] ?? {
    month: 8,
    chekis: 0,
  };

  const milestoneTargets = yearItems.filter(
    (c) => c.milestone === '初遇 100 天' || c.milestone === '百切纪念' || c.milestone === '三拼'
  );

  return {
    ...base,
    yearChekis,
    yearMeetingChekis,
    yearSoloChekis,
    yearShukudaiChekis,
    topChekiMonth: topChekiMonthEntry.month,
    topChekiMonthCount: topChekiMonthEntry.chekis,
    monthly,
    milestones: milestoneTargets,
  };
}
