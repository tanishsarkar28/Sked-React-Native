import { ExamItem, daysUntilExam } from '../models/examItem';

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Pure TypeScript on-device parser for LPU exam datesheet & seating plan HTML.
 */
export function parseExamHtml(html: string): ExamItem[] {
  const exams: ExamItem[] = [];
  if (!html) return exams;

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;

  let rowMatch: RegExpExecArray | null;
  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const cells: string[] = [];
    let cellMatch: RegExpExecArray | null;
    cellRegex.lastIndex = 0;

    while ((cellMatch = cellRegex.exec(rowMatch[1])) !== null) {
      cells.push(stripTags(cellMatch[1]));
    }
    if (cells.length < 3) continue;

    const courseCell = cells.find((c) => /\b[A-Z]{2,4}\d{3}\b/.test(c));
    if (!courseCell) continue;

    const codeMatch = courseCell.match(/\b([A-Z]{2,4}\d{3})\b/);
    const courseCode = codeMatch ? codeMatch[1] : courseCell;

    const dateCell =
      cells.find((c) =>
        /\b\d{1,2}[\s\-/]+(?:[A-Za-z]{3,9}|\d{1,2})[\s\-/]+\d{2,4}\b/.test(c)
      ) || '';
    if (!dateCell) continue;

    const timeCell =
      cells.find((c) => /\d{1,2}:\d{2}/.test(c)) || '09:30 AM – 12:30 PM';
    const typeCell =
      cells.find((c) => /\b(MTE|ETE|MTP|ETP|PRACTICAL|THEORY)\b/i.test(c)) || 'ETE';
    const roomCell =
      cells.find((c) => /\b\d{2,3}-\d{2,3}\b/.test(c)) || '';

    exams.push({
      courseCode,
      courseTitle: courseCell.replace(courseCode, '').replace(/^[\s\-:]+/, '').trim(),
      dateStr: dateCell,
      dayName: '',
      timeSlot: timeCell,
      session: /PM/i.test(timeCell) && !/^0?9:|^10:|^11:/i.test(timeCell) ? 'Afternoon' : 'Morning',
      examType: typeCell.toUpperCase(),
      room: roomCell,
      seatNo: '',
      reportingTime: 'Report 30 min prior',
    });
  }

  return sortExamsByDate(exams);
}

export function sortExamsByDate(exams: ExamItem[]): ExamItem[] {
  return [...exams].sort((a, b) => daysUntilExam(a) - daysUntilExam(b));
}
