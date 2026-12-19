import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ClassEntry,
  ClassTimingState,
  getClassTagLabel,
  isMakeupClass,
} from '../models/classEntry';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface ClassCardProps {
  item: ClassEntry;
  timingState?: ClassTimingState;
  onPress?: () => void;
}

const TIMING_COLORS: Record<ClassTimingState, { bar: string; badge: string; label: string }> = {
  onGoing: {
    bar: SkedColors.onGoingGreen,
    badge: SkedColors.onGoingGreen,
    label: 'ON GOING',
  },
  upcoming: {
    bar: SkedColors.upcomingOrange,
    badge: SkedColors.upcomingOrange,
    label: 'UPCOMING',
  },
  pending: {
    bar: 'rgba(129, 140, 248, 0.7)',
    badge: SkedColors.pendingIndigo,
    label: 'PENDING',
  },
  over: {
    bar: SkedColors.overBar,
    badge: SkedColors.overGrey,
    label: 'OVER',
  },
};

export const ClassCard: React.FC<ClassCardProps> = ({
  item,
  timingState = 'pending',
  onPress,
}) => {
  const isOnGoing = timingState === 'onGoing';
  const isOver = timingState === 'over';
  const stateMeta = TIMING_COLORS[timingState];
  const tagLabel = getClassTagLabel(item.type);
  const makeup = isMakeupClass(item);

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      style={[
        styles.card,
        isOnGoing && styles.cardOngoing,
        isOver && styles.cardOver,
      ]}
    >
      <View style={[styles.verticalBar, { backgroundColor: stateMeta.bar }]} />

      <View style={styles.content}>
        {/* Top Row: Course Code + Badges */}
        <View style={styles.topRow}>
          <Text style={[styles.courseCode, isOver && styles.textMuted]}>
            {item.courseCode}
          </Text>

          <View style={styles.badgesRow}>
            {makeup && (
              <View style={styles.makeupBadge}>
                <Text style={styles.makeupBadgeText}>MAKE-UP</Text>
              </View>
            )}
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>{tagLabel}</Text>
            </View>
            <View style={[styles.statusBadge, { borderColor: stateMeta.badge }]}>
              <Text style={[styles.statusBadgeText, { color: stateMeta.badge }]}>
                {stateMeta.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Course Description */}
        {!!item.description && (
          <Text style={styles.description} numberOfLines={1}>
            {item.description}
          </Text>
        )}

        {/* Metadata Row: Time + Room + Teacher */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={13} color={SkedColors.slate} />
            <Text style={styles.metaText}>
              {item.start} – {item.end}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={13} color={SkedColors.blaze} />
            <Text style={[styles.metaText, styles.roomText]}>{item.room}</Text>
          </View>

          {!!item.teacher && (
            <View style={[styles.metaItem, { flex: 1 }]}>
              <Ionicons name="person-outline" size={13} color={SkedColors.slate} />
              <Text style={styles.metaText} numberOfLines={1}>
                {item.teacher}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
    marginVertical: 4,
  },
  cardOngoing: {
    borderColor: 'rgba(16, 185, 129, 0.45)',
    borderWidth: 1.5,
  },
  cardOver: {
    opacity: 0.72,
  },
  verticalBar: {
    width: 3,
    height: 58,
    borderRadius: 1.5,
    marginRight: 12,
  },
  content: {
    flex: 1,
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  courseCode: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 19,
    color: SkedColors.chalk,
    letterSpacing: 0.4,
  },
  textMuted: {
    color: SkedColors.slate,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  makeupBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 107, 26, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 26, 0.6)',
  },
  makeupBadgeText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 10,
    color: SkedColors.blaze,
    letterSpacing: 0.5,
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  typeBadgeText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.4,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  description: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12,
    color: SkedColors.slate,
    fontVariant: ['tabular-nums'],
  },
  roomText: {
    color: SkedColors.chalk,
    fontFamily: SkedFonts.bodySemiBold,
  },
});
