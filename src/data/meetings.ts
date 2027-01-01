import meetingsRaw from './meetings.json';

export interface Meeting {
  n: number;
  ordinal: string;
  date: string;
  altDates?: string[];
  displayDate: string;
  city: string;
  venue: string;
  event: string;
  photo: string;
  webp: string;
  gridWebp: string;
  landscape: boolean;
  favorite?: boolean;
  tags: string[];
  note: string;
  chekiCount?: number;
  chekiAdded?: number;
}

export const MEETINGS: Meeting[] = meetingsRaw as Meeting[];

export interface CityInfo {
  name: string;
  province: string;
  lat: number;
  lng: number;
  // Hand-tuned coordinates on the 640x520 Northeast China scrapbook SVG map
  svgX: number;
  svgY: number;
  desc: string;
}

export const CITY_INFO: Record<string, CityInfo> = {
  哈尔滨: {
    name: '哈尔滨',
    province: '黑龙江',
    lat: 45.8038,
    lng: 126.535,
    svgX: 378,
    svgY: 222,
    desc: '故事开始的地方，第一次见面在这里。',
  },
  长春: {
    name: '长春',
    province: '吉林',
    lat: 43.8171,
    lng: 125.3235,
    svgX: 340,
    svgY: 318,
    desc: '见面最常去的主场城市，藏着生日 SP 与好崩溃出道。',
  },
  沈阳: {
    name: '沈阳',
    province: '辽宁',
    lat: 41.8057,
    lng: 123.4315,
    svgX: 282,
    svgY: 404,
    desc: '夏天连着远征两天的城市，也留下了主拍立得。',
  },
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getTotalCheki(baseCount: number): number {
  const extra = MEETINGS.reduce((sum, m) => sum + (m.chekiAdded ?? 0), 0);
  return baseCount + extra;
}

export function getMeetingCaption(m: Meeting): string {
  return `${m.ordinal} ${m.displayDate} ${m.event} ${m.city}`;
}

export function getMeetingLabel(m: Meeting): string {
  if (m.event === '初遇见面') return `${m.ordinal} · ${m.city}`;
  if (m.event === '长春演出' || m.event === '五月长春' || m.event === '五月再见') {
    return `${m.ordinal} · ${m.city}`;
  }
  return `${m.ordinal} · ${m.event} · ${m.city}`;
}

export function getCityStats() {
  const map = new Map<string, number>();
  for (const m of MEETINGS) {
    map.set(m.city, (map.get(m.city) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([city, count]) => ({
      city,
      count,
      percent: Math.round((count / MEETINGS.length) * 100),
      info: CITY_INFO[city],
    }))
    .sort((a, b) => b.count - a.count);
}

export function getQuarterStats() {
  const map = new Map<string, number>();
  for (const m of MEETINGS) {
    const [y, mo] = m.date.split('-').map(Number);
    const q = Math.floor((mo - 1) / 3) + 1;
    const key = `${y} Q${q}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
}

export function getYearStats(year: number) {
  const items = MEETINGS.filter((m) => m.date.startsWith(`${year}-`) || (m.altDates ?? []).some((d) => d.startsWith(`${year}-`)));
  const monthly = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    count: 0,
    events: [] as string[],
  }));

  for (const m of MEETINGS) {
    if (m.date.startsWith(`${year}-`)) {
      const mo = Number(m.date.split('-')[1]);
      if (mo >= 1 && mo <= 12) {
        monthly[mo - 1].count += 1;
        monthly[mo - 1].events.push(m.event);
      }
    } else if ((m.altDates ?? []).some((d) => d.startsWith(`${year}-`))) {
      const match = (m.altDates ?? []).find((d) => d.startsWith(`${year}-`))!;
      const mo = Number(match.split('-')[1]);
      if (mo >= 1 && mo <= 12) {
        monthly[mo - 1].count += 1;
        monthly[mo - 1].events.push(m.event);
      }
    }
  }

  const cityMap = new Map<string, number>();
  for (const m of items) {
    cityMap.set(m.city, (cityMap.get(m.city) ?? 0) + 1);
  }
  const topCityEntry = Array.from(cityMap.entries()).sort((a, b) => b[1] - a[1])[0] ?? ['长春', 0];
  const topMonthEntry = [...monthly].sort((a, b) => b.count - a.count)[0];

  // Sequential inter-city travel distance across meetings touching this year
  let km = 0;
  for (let i = 1; i < items.length; i++) {
    const a = CITY_INFO[items[i - 1].city];
    const b = CITY_INFO[items[i].city];
    if (a && b && a.name !== b.name) {
      km += haversineKm(a.lat, a.lng, b.lat, b.lng);
    }
  }

  const favorite = items.find((m) => m.favorite) ?? items[0] ?? MEETINGS[0];

  return {
    year,
    items,
    totalMeetings: items.length,
    uniqueCities: cityMap.size,
    cities: Array.from(cityMap.keys()),
    topCity: topCityEntry[0],
    topCityCount: topCityEntry[1],
    topMonth: topMonthEntry.month,
    topMonthCount: topMonthEntry.count,
    monthly,
    totalKm: Math.round(km),
    favorite,
  };
}
