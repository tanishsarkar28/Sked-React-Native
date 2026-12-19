import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ExamItem,
  daysUntilExam,
  displayExamType,
  formatExamDate,
  getExamStatus,
} from '../models/examItem';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface ExamScreenProps {
  exams: ExamItem[];
  onRefresh: () => void;
}

type ExamFilter = 'ALL' | 'UPCOMING' | 'OVER';

export const ExamScreen: React.FC<ExamScreenProps> = ({ exams, onRefresh }) => {
  const [filter, setFilter] = useState<ExamFilter>('ALL');

  const upcomingExams = useMemo(
    () => exams.filter((e) => getExamStatus(e) !== 'completed'),
    [exams]
  );
  const completedExams = useMemo(
    () => exams.filter((e) => getExamStatus(e) === 'completed'),
    [exams]
  );

  const nextExam = useMemo(() => {
    if (upcomingExams.length === 0) return null;
    return [...upcomingExams].sort((a, b) => daysUntilExam(a) - daysUntilExam(b))[0];
  }, [upcomingExams]);

  const filteredList =
    filter === 'UPCOMING'
      ? upcomingExams
      : filter === 'OVER'
      ? completedExams
      : exams;

  if (exams.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyCard}>
          <Ionicons name="school-outline" size={34} color={SkedColors.blaze} />
          <Text style={styles.emptyTitle}>NO EXAMS SYNCED</Text>
          <Text style={styles.emptySub}>
            Tap sync to fetch your MTE & ETE datesheet and seating plan from UMS.
          </Text>
          <TouchableOpacity onPress={onRefresh} style={styles.syncBtn}>
            <Text style={styles.syncBtnText}>SYNC EXAMS</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Exam Radar */}
      {nextExam && (
        <View style={styles.radarCard}>
          <View style={styles.radarTop}>
            <View style={styles.radarPill}>
              <View style={styles.radarDot} />
              <Text style={styles.radarPillText}>EXAM RADAR • NEXT UP</Text>
            </View>
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownText}>
                {daysUntilExam(nextExam) === 0
                  ? 'TODAY'
                  : daysUntilExam(nextExam) === 1
                  ? 'TOMORROW'
                  : `IN ${daysUntilExam(nextExam)} DAYS`}
              </Text>
            </View>
          </View>

          <Text style={styles.radarCode}>{nextExam.courseCode}</Text>
          {!!nextExam.courseTitle && (
            <Text style={styles.radarTitle}>{nextExam.courseTitle}</Text>
          )}

          <View style={styles.radarMetaGrid}>
            <View style={styles.radarMetaItem}>
              <Ionicons name="calendar-outline" size={14} color={SkedColors.blaze} />
              <Text style={styles.radarMetaText}>{formatExamDate(nextExam.dateStr)}</Text>
            </View>
            <View style={styles.radarMetaItem}>
              <Ionicons name="time-outline" size={14} color={SkedColors.blaze} />
              <Text style={styles.radarMetaText}>{nextExam.timeSlot}</Text>
            </View>
            <View style={styles.radarMetaItem}>
              <Ionicons name="location-outline" size={14} color={SkedColors.blaze} />
              <Text style={styles.radarMetaText}>
                Room {nextExam.room || 'TBA'}
                {nextExam.seatNo ? ` • Seat ${nextExam.seatNo}` : ''}
              </Text>
            </View>
            {!!nextExam.reportingTime && (
              <View style={styles.radarMetaItem}>
                <Ionicons name="alarm-outline" size={14} color={SkedColors.onGoingGreen} />
                <Text style={[styles.radarMetaText, { color: SkedColors.onGoingGreen }]}>
                  {nextExam.reportingTime}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'ALL', label: 'ALL', count: exams.length },
            { key: 'UPCOMING', label: 'UPCOMING', count: upcomingExams.length },
            { key: 'OVER', label: 'OVER', count: completedExams.length },
          ] as const
        ).map((chip) => {
          const active = filter === chip.key;
          return (
            <TouchableOpacity
              key={chip.key}
              onPress={() => setFilter(chip.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text
                style={[styles.filterChipText, active && styles.filterChipTextActive]}
              >
                {chip.label} ({chip.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Exam Cards */}
      {filteredList.map((exam, idx) => {
        const status = getExamStatus(exam);
        const isOver = status === 'completed';
        const typeTag = displayExamType(exam.examType);
        const isMte = typeTag.startsWith('MT');
        const days = daysUntilExam(exam);

        return (
          <View
            key={`${exam.courseCode}_${idx}`}
            style={[styles.examCard, isOver && styles.examCardOver]}
          >
            <View style={styles.examTopRow}>
              <View style={styles.examLeftTitle}>
                <Text style={styles.examCode}>{exam.courseCode}</Text>
                <View
                  style={[
                    styles.typePill,
                    isMte ? styles.typePillMte : styles.typePillEte,
                  ]}
                >
                  <Text
                    style={[
                      styles.typePillText,
                      isMte ? { color: SkedColors.blaze } : { color: SkedColors.slate },
                    ]}
                  >
                    {typeTag}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.daysBadge,
                  isOver
                    ? { color: SkedColors.overGrey }
                    : days <= 1
                    ? { color: SkedColors.onGoingGreen }
                    : { color: SkedColors.upcomingBlue },
                ]}
              >
                {isOver ? 'COMPLETED' : days === 0 ? 'TODAY' : `${days}D LEFT`}
              </Text>
            </View>

            {!!exam.courseTitle && (
              <Text style={styles.examCourseTitle}>{exam.courseTitle}</Text>
            )}

            <View style={styles.examDetailsRow}>
              <Text style={styles.examDetailText}>{formatExamDate(exam.dateStr)}</Text>
              <Text style={styles.dotSep}>•</Text>
              <Text style={styles.examDetailText}>{exam.timeSlot}</Text>
            </View>

            <View style={styles.seatingRow}>
              <View style={styles.seatBox}>
                <Ionicons name="business-outline" size={13} color={SkedColors.slate} />
                <Text style={styles.seatText}>Room {exam.room || 'TBA'}</Text>
              </View>
              {!!exam.seatNo && (
                <View style={styles.seatBox}>
                  <Ionicons name="grid-outline" size={13} color={SkedColors.blaze} />
                  <Text style={[styles.seatText, { color: SkedColors.chalk }]}>
                    Seat {exam.seatNo}
                  </Text>
                </View>
              )}
              {!!exam.reportingTime && (
                <Text style={styles.reportingText}>{exam.reportingTime}</Text>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  emptyCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 20,
    color: SkedColors.chalk,
  },
  emptySub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
    textAlign: 'center',
  },
  syncBtn: {
    marginTop: 6,
    backgroundColor: SkedColors.blaze,
    borderRadius: SkedRadius.input,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  syncBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 14,
    color: SkedColors.ink,
    letterSpacing: 0.6,
  },
  radarCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 26, 0.55)',
    padding: 16,
    marginBottom: 14,
  },
  radarTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  radarPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  radarDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: SkedColors.blaze,
  },
  radarPillText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.blaze,
    letterSpacing: 0.8,
  },
  countdownBadge: {
    backgroundColor: 'rgba(255, 107, 26, 0.16)',
    borderWidth: 1,
    borderColor: SkedColors.blaze,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  countdownText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.blaze,
    letterSpacing: 0.6,
  },
  radarCode: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 28,
    color: SkedColors.chalk,
  },
  radarTitle: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 14,
    color: SkedColors.slate,
    marginBottom: 12,
  },
  radarMetaGrid: {
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
    paddingTop: 10,
  },
  radarMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radarMetaText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 13,
    color: SkedColors.chalk,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SkedRadius.input,
    backgroundColor: SkedColors.slab,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  filterChipActive: {
    borderColor: SkedColors.blaze,
    backgroundColor: 'rgba(255, 107, 26, 0.14)',
  },
  filterChipText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.slate,
    letterSpacing: 0.5,
  },
  filterChipTextActive: {
    color: SkedColors.blaze,
  },
  examCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
    marginBottom: 10,
    gap: 6,
  },
  examCardOver: {
    opacity: 0.65,
  },
  examTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  examLeftTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  examCode: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 20,
    color: SkedColors.chalk,
  },
  typePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
  },
  typePillMte: {
    borderColor: 'rgba(255, 107, 26, 0.6)',
    backgroundColor: 'rgba(255, 107, 26, 0.12)',
  },
  typePillEte: {
    borderColor: SkedColors.rule,
    backgroundColor: SkedColors.ink,
  },
  typePillText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  daysBadge: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  examCourseTitle: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
  },
  examDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  examDetailText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12.5,
    color: SkedColors.chalk,
    fontVariant: ['tabular-nums'],
  },
  dotSep: {
    color: SkedColors.slate,
  },
  seatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
  },
  seatBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  seatText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12,
    color: SkedColors.slate,
  },
  reportingText: {
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 11.5,
    color: SkedColors.onGoingGreen,
    marginLeft: 'auto',
  },
});
