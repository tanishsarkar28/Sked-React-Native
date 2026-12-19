export type ExamStatus = 'today' | 'tomorrow' | 'upcoming' | 'completed';

export interface ExamItem {
  courseCode: string;
  courseTitle: string;
  dateStr: string;
  dayName: string;
  timeSlot: string;
  session: string;
  examType: string;
  room: string;
  seatNo: string;
  reportingTime: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function parseExamDate(dateStr: string): Date | null {
  const raw = dateStr.trim();
  if (!raw) return null;

  // ISO yyyy-MM-dd
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const [y, m, d] = raw.slice(0, 10).split('-').map(Number);
    if (y && m && d) return new Date(y, m - 1, d);
  }

  // "01 Oct 2026" or "01-Oct-2026"
  const namedMatch = raw.match(/^(\d{1,2})[\s\-/]+([A-Za-z]{3,9})[\s\-/]+(\d{2,4})$/);
  if (namedMatch) {
    const day = parseInt(namedMatch[1], 10) || 1;
    const month = MONTH_MAP[namedMatch[2].toLowerCase().slice(0, 3)] ?? 0;
    let year = parseInt(namedMatch[3], 10) || new Date().getFullYear();
    if (year < 100) year += 2000;
    return new Date(year, month, day);
  }

  // "Oct 01, 2026"
  const namedMatch2 = raw.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{2,4})$/);
  if (namedMatch2) {
    const month = MONTH_MAP[namedMatch2[1].toLowerCase().slice(0, 3)] ?? 0;
    const day = parseInt(namedMatch2[2], 10) || 1;
    let year = parseInt(namedMatch2[3], 10) || new Date().getFullYear();
    if (year < 100) year += 2000;
    return new Date(year, month, day);
  }

  // "01-10-2026" or "01/10/2026"
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10) || 1;
    const month = (parseInt(dmyMatch[2], 10) || 1) - 1;
    let year = parseInt(dmyMatch[3], 10) || new Date().getFullYear();
    if (year < 100) year += 2000;
    return new Date(year, month, day);
  }

  return null;
}

export function formatExamDate(dateStr: string): string {
  const dt = parseExamDate(dateStr);
  if (!dt) return dateStr;
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const wd = weekdays[dt.getDay()];
  const mo = months[dt.getMonth()];
  const dayPad = String(dt.getDate()).padStart(2, '0');
  return `${wd}, ${dayPad} ${mo} ${dt.getFullYear()}`;
}

export function daysUntilExam(exam: ExamItem): number {
  const examDate = parseExamDate(exam.dateStr);
  if (!examDate) return 999;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = examDate.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getExamStatus(exam: ExamItem): ExamStatus {
  const days = daysUntilExam(exam);
  if (days < 0) return 'completed';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return 'upcoming';
}

export function displayExamType(examType: string): string {
  switch (examType.toUpperCase().trim()) {
    case 'PRAC':
    case 'PRACTICAL':
    case 'LAB':
      return 'ETP';
    case 'MTP':
      return 'MTP';
    case 'MTE':
      return 'MTE';
    case 'ETE':
      return 'ETE';
    default:
      return examType.toUpperCase().trim() || 'EXAM';
  }
}
