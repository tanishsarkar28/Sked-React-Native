import { ClassEntry, getStartMinutes, isMakeupExpired } from '../models/classEntry';

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export function todayName(): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
}

export function getClassesForDay(allClasses: ClassEntry[], day: string): ClassEntry[] {
  const target = day.trim().toLowerCase();
  return allClasses
    .filter((c) => c.day.trim().toLowerCase() === target && !isMakeupExpired(c))
    .sort((a, b) => getStartMinutes(a) - getStartMinutes(b));
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, ' '));
}

/**
 * Pure TypeScript on-device UMS timetable HTML parser.
 * Extracts structured ClassEntry records from LPU UMS / studentums timetable tables.
 */
export function parseTimetableHtml(html: string): ClassEntry[] {
  const results: ClassEntry[] = [];
  if (!html) return results;

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;

  let currentDay = '';
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const rowHtml = rowMatch[1];
    const cells: string[] = [];
    let cellMatch: RegExpExecArray | null;
    cellRegex.lastIndex = 0;

    while ((cellMatch = cellRegex.exec(rowHtml)) !== null) {
      cells.push(stripTags(cellMatch[1]));
    }

    if (cells.length === 0) continue;

    // Detect day header
    const firstLower = cells[0].toLowerCase();
    const matchedDay = WEEKDAYS.find((d) => firstLower.includes(d.toLowerCase()));
    if (matchedDay) {
      currentDay = matchedDay;
    }

    // Look for time range like "09:00 AM - 10:00 AM" or "09:00-10:00"
    const timeIdx = cells.findIndex((c) => /\d{1,2}:\d{2}\s*(?:AM|PM)?\s*[-–to]+\s*\d{1,2}:\d{2}/i.test(c));
    if (timeIdx === -1 || !currentDay) continue;

    const timeRange = cells[timeIdx];
    const [rawStart = '', rawEnd = ''] = timeRange.split(/[-–]|to/i).map((s) => s.trim());

    // Find course code (e.g. CSE310, INT404, PEA305)
    const courseCell = cells.find((c) => /\b[A-Z]{2,4}\d{3}\b/.test(c)) || '';
    const courseMatch = courseCell.match(/\b([A-Z]{2,4}\d{3})\b/);
    const courseCode = courseMatch ? courseMatch[1] : courseCell;
    if (!courseCode) continue;

    const roomCell =
      cells.find((c) => /\b\d{2,3}-\d{2,3}[A-Z]?\b/.test(c) || /block|room/i.test(c)) || 'TBA';
    const typeCell =
      cells.find((c) => /^(lecture|practical|tutorial|lec|prac|tut)$/i.test(c)) || 'Lecture';
    const type =
      /prac/i.test(typeCell)
        ? 'Practical'
        : /tut/i.test(typeCell)
        ? 'Tutorial'
        : 'Lecture';

    results.push({
      day: currentDay,
      timeRange,
      start: rawStart,
      end: rawEnd,
      room: roomCell,
      courseCode,
      type,
      teacher: cells[cells.length - 1] || '',
      section: '',
      group: '',
      description: courseCell,
    });
  }

  return results;
}
