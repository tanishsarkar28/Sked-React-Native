export type ClassTimingState = 'onGoing' | 'upcoming' | 'pending' | 'over';

export interface ClassEntry {
  day: string;
  timeRange: string;
  start: string;
  end: string;
  room: string;
  courseCode: string;
  type: 'Lecture' | 'Practical' | 'Tutorial' | string;
  teacher: string;
  section: string;
  group: string;
  description: string;
  makeupWeekEndMillis?: number;
}

export function parseTimeMinutes(timeStr: string): number {
  const clean = timeStr.trim().toUpperCase();
  const isPm = clean.includes('PM') || clean.includes('P.M.');
  const isAm = clean.includes('AM') || clean.includes('A.M.');
  const timeOnly = clean.replace(/[^0-9:]/g, '');
  const parts = timeOnly.split(':');
  if (parts.length >= 2) {
    let h = parseInt(parts[0].trim(), 10) || 0;
    const mStr = parts[1].trim();
    const m = parseInt(mStr.length >= 2 ? mStr.slice(0, 2) : mStr, 10) || 0;
    if (isPm && h < 12) {
      h += 12;
    } else if (isAm && h === 12) {
      h = 0;
    }
    return h * 60 + m;
  }
  return 0;
}

export function getStartMinutes(entry: ClassEntry): number {
  return parseTimeMinutes(entry.start);
}

export function getEndMinutes(entry: ClassEntry): number {
  const val = parseTimeMinutes(entry.end);
  if (val > 0) return val;
  const s = getStartMinutes(entry);
  return s > 0 ? s + 50 : 0;
}

export function isMakeupClass(entry: ClassEntry): boolean {
  const t = entry.type.toLowerCase();
  const d = entry.description.toLowerCase();
  return (
    t.includes('make') ||
    t.includes('adjust') ||
    t.includes('extra') ||
    t.includes('compensat') ||
    t.includes('substitut') ||
    d.includes('make-up') ||
    d.includes('makeup') ||
    d.includes('adjustment') ||
    d.includes('extra class') ||
    d.includes('compensatory') ||
    d.includes('substitute') ||
    d.includes('make up')
  );
}

export function isMakeupExpired(entry: ClassEntry, nowMillis = Date.now()): boolean {
  if (!isMakeupClass(entry) || !entry.makeupWeekEndMillis || entry.makeupWeekEndMillis <= 0) {
    return false;
  }
  return nowMillis > entry.makeupWeekEndMillis;
}

export function getClassUniqueKey(entry: ClassEntry): string {
  return `${entry.courseCode.toUpperCase()}_${entry.day.toLowerCase()}_${entry.start.trim()}_${entry.end.trim()}_${entry.room.toLowerCase()}`;
}

export function getClassTimingState(
  entry: ClassEntry,
  isToday: boolean,
  nowMinutes: number,
  nextUpcomingKey?: string
): ClassTimingState {
  if (!isToday) return 'pending';
  const s = getStartMinutes(entry);
  const e = getEndMinutes(entry);
  if (s <= 0 || e <= 0) return 'pending';
  if (nowMinutes >= s && nowMinutes < e) return 'onGoing';
  if (nowMinutes >= e) return 'over';
  if (nextUpcomingKey && getClassUniqueKey(entry) === nextUpcomingKey) return 'upcoming';
  return 'pending';
}

export function getClassTagLabel(type: string): string {
  switch (type) {
    case 'Lecture':
      return 'LEC';
    case 'Practical':
      return 'PRAC';
    case 'Tutorial':
      return 'TUT';
    default: {
      const upper = type.toUpperCase();
      return upper.length > 4 ? upper.slice(0, 4) : upper;
    }
  }
}
