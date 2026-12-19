import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ClassEntry,
  getClassTimingState,
  getClassUniqueKey,
  getEndMinutes,
  getStartMinutes,
} from '../models/classEntry';
import { ExamItem, daysUntilExam } from '../models/examItem';
import {
  DEFAULT_GATE_PASS,
  DEFAULT_LEAVE_BALANCE,
  DEFAULT_LEAVE_PROFILE,
  HostelGatePass,
  LeaveBalance,
  LeaveProfile,
  LeaveRecord,
} from '../models/leaveModels';
import { StorageService } from '../services/storageService';
import {
  WEEKDAYS,
  getClassesForDay,
  todayName,
} from '../services/timetableParser';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';
import { ClassCard } from '../components/ClassCard';
import { AboutDeveloperModal } from '../components/AboutDeveloperModal';
import { ExamScreen } from './ExamScreen';
import { LeaveScreen } from './LeaveScreen';
import { LeaveSlipScreen } from './LeaveSlipScreen';

type ActiveTab = 'HOME' | 'CLASSES' | 'EXAMS' | 'LEAVE' | 'PASS';

interface DashboardScreenProps {
  userId: string;
  onLogout: () => void;
  onRequestReSync: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  userId,
  onLogout,
  onRequestReSync,
}) => {
  const today = todayName();
  const [activeTab, setActiveTab] = useState<ActiveTab>('HOME');
  const [selectedDay, setSelectedDay] = useState<string>(
    WEEKDAYS.includes(today as (typeof WEEKDAYS)[number]) ? today : 'Monday'
  );

  const [allClasses, setAllClasses] = useState<ClassEntry[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>(DEFAULT_LEAVE_BALANCE);
  const [leaveProfile, setLeaveProfile] = useState<LeaveProfile>(DEFAULT_LEAVE_PROFILE);
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [gatePass, setGatePass] = useState<HostelGatePass>(DEFAULT_GATE_PASS);
  const [lastSyncTs, setLastSyncTs] = useState<number>(0);
  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  const [showAbout, setShowAbout] = useState(false);

  const loadData = useCallback(async () => {
    const [cls, ex, bal, prof, recs, pass, ts] = await Promise.all([
      StorageService.getTimetable(),
      StorageService.getExams(),
      StorageService.getLeaveBalance(),
      StorageService.getLeaveProfile(),
      StorageService.getLeaveRecords(),
      StorageService.getGatePass(),
      StorageService.getLastSyncTimestamp(),
    ]);
    setAllClasses(cls);
    setExams(ex);
    setLeaveBalance(bal);
    setLeaveProfile(prof);
    setLeaveRecords(recs);
    setGatePass(pass);
    setLastSyncTs(ts);
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 30000);
    return () => clearInterval(timer);
  }, [loadData]);

  const todayClasses = useMemo(
    () => getClassesForDay(allClasses, today),
    [allClasses, today]
  );

  const dayClasses = useMemo(
    () => getClassesForDay(allClasses, selectedDay),
    [allClasses, selectedDay]
  );

  const nextUpcomingTodayKey = useMemo(() => {
    const next = todayClasses.find((c) => getStartMinutes(c) > nowMinutes);
    return next ? getClassUniqueKey(next) : undefined;
  }, [todayClasses, nowMinutes]);

  const ongoingClass = useMemo(
    () =>
      todayClasses.find((c) => {
        const s = getStartMinutes(c);
        const e = getEndMinutes(c);
        return s > 0 && e > 0 && nowMinutes >= s && nowMinutes < e;
      }),
    [todayClasses, nowMinutes]
  );

  const nextClass = useMemo(
    () => todayClasses.find((c) => getStartMinutes(c) > nowMinutes),
    [todayClasses, nowMinutes]
  );

  const nextExam = useMemo(() => {
    const upcoming = exams
      .filter((e) => daysUntilExam(e) >= 0)
      .sort((a, b) => daysUntilExam(a) - daysUntilExam(b));
    return upcoming[0] ?? null;
  }, [exams]);

  const syncLabel = useMemo(() => {
    if (!lastSyncTs) return 'Offline Cache';
    const diffMin = Math.floor((Date.now() - lastSyncTs) / 60000);
    if (diffMin < 1) return 'Synced just now';
    if (diffMin < 60) return `Synced ${diffMin}m ago`;
    const d = new Date(lastSyncTs);
    return `Synced ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }, [lastSyncTs]);

  const confirmLogout = () => {
    Alert.alert('Sign Out', 'Clear local UMS session and return to login?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: onLogout,
      },
    ]);
  };

  const renderHomeTab = () => {
    const isSunday = today === 'Sunday';
    const spotlight = ongoingClass || nextClass;

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Row */}
        <View style={styles.sectionTitleRow}>
          <View>
            <Text style={styles.todayTitle}>
              {isSunday ? 'SUNDAY.' : 'TODAY.'}
            </Text>
            <Text style={styles.todaySub}>
              {today} • {userId}
            </Text>
          </View>
          <View style={styles.syncPill}>
            <View style={styles.syncDot} />
            <Text style={styles.syncText}>{syncLabel}</Text>
          </View>
        </View>

        {/* Sunday Chill Mode */}
        {isSunday ? (
          <View style={styles.sundayCard}>
            <Text style={styles.sundayEmoji}>☕</Text>
            <Text style={styles.sundayHeadline}>ENJOY YOUR SUNDAY.</Text>
            <Text style={styles.sundaySub}>
              Zero lectures scheduled today. Recharge for the week ahead.
            </Text>
          </View>
        ) : (
          <>
            {/* Live NOW / NEXT Spotlight */}
            {spotlight ? (
              <View style={styles.spotlightCard}>
                <View style={styles.spotlightTop}>
                  <View style={styles.nowBadge}>
                    <View
                      style={[
                        styles.nowDot,
                        {
                          backgroundColor: ongoingClass
                            ? SkedColors.onGoingGreen
                            : SkedColors.blaze,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.nowBadgeText,
                        {
                          color: ongoingClass
                            ? SkedColors.onGoingGreen
                            : SkedColors.blaze,
                        },
                      ]}
                    >
                      {ongoingClass ? 'NOW. ON GOING' : 'NEXT DEPARTURE'}
                    </Text>
                  </View>
                  <Text style={styles.spotlightRoom}>
                    Room {spotlight.room}
                  </Text>
                </View>

                <Text style={styles.spotlightCode}>{spotlight.courseCode}</Text>
                <Text style={styles.spotlightDesc} numberOfLines={1}>
                  {spotlight.description || spotlight.type}
                </Text>
                <Text style={styles.spotlightTime}>
                  {spotlight.start} – {spotlight.end} • {spotlight.teacher}
                </Text>
              </View>
            ) : (
              <View style={styles.allDoneCard}>
                <Ionicons
                  name="checkmark-done-circle"
                  size={26}
                  color={SkedColors.onGoingGreen}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.allDoneTitle}>ALL CLASSES OVER</Text>
                  <Text style={styles.allDoneSub}>
                    No remaining classes on today&apos;s departures board.
                  </Text>
                </View>
              </View>
            )}
          </>
        )}

        {/* Quick Action Strip: Next Exam & Gate Pass */}
        <View style={styles.quickGrid}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('EXAMS')}
            style={styles.quickCard}
          >
            <Text style={styles.quickLabel}>EXAM RADAR</Text>
            <Text style={styles.quickValue}>
              {nextExam ? nextExam.courseCode : 'CLEAR'}
            </Text>
            <Text style={styles.quickSub}>
              {nextExam ? `In ${daysUntilExam(nextExam)} days` : 'No upcoming exams'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('PASS')}
            style={styles.quickCard}
          >
            <Text style={styles.quickLabel}>GATE PASS</Text>
            <Text style={[styles.quickValue, { color: SkedColors.blaze }]}>
              {gatePass.leaveId ? 'READY' : 'NONE'}
            </Text>
            <Text style={styles.quickSub}>
              {gatePass.leaveId || 'Tap to apply leave'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Today's Departures Board */}
        {!isSunday && (
          <View style={{ marginTop: 8 }}>
            <Text style={styles.boardHeader}>
              DEPARTURES BOARD ({todayClasses.length})
            </Text>
            {todayClasses.length === 0 ? (
              <View style={styles.emptyDayCard}>
                <Text style={styles.emptyDayText}>
                  No classes scheduled for {today}.
                </Text>
              </View>
            ) : (
              todayClasses.map((cls) => (
                <ClassCard
                  key={getClassUniqueKey(cls)}
                  item={cls}
                  timingState={getClassTimingState(
                    cls,
                    true,
                    nowMinutes,
                    nextUpcomingTodayKey
                  )}
                />
              ))
            )}
          </View>
        )}
      </ScrollView>
    );
  };

  const renderClassesTab = () => {
    const isSelectedToday = selectedDay === today;
    return (
      <View style={{ flex: 1 }}>
        {/* Day Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayStrip}
          style={styles.dayStripContainer}
        >
          {WEEKDAYS.map((day) => {
            const active = selectedDay === day;
            return (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[styles.dayChip, active && styles.dayChipActive]}
              >
                <Text
                  style={[styles.dayChipText, active && styles.dayChipTextActive]}
                >
                  {day.slice(0, 3).toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.boardHeader}>
            {selectedDay.toUpperCase()} ({dayClasses.length})
          </Text>
          {dayClasses.length === 0 ? (
            <View style={styles.emptyDayCard}>
              <Text style={styles.emptyDayText}>
                No classes scheduled on {selectedDay}.
              </Text>
            </View>
          ) : (
            dayClasses.map((cls) => (
              <ClassCard
                key={getClassUniqueKey(cls)}
                item={cls}
                timingState={getClassTimingState(
                  cls,
                  isSelectedToday,
                  nowMinutes,
                  nextUpcomingTodayKey
                )}
              />
            ))
          )}
        </ScrollView>
      </View>
    );
  };

  const NAV_ITEMS: {
    key: ActiveTab;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    { key: 'HOME', label: 'HOME', icon: 'home-outline' },
    { key: 'CLASSES', label: 'CLASSES', icon: 'calendar-outline' },
    { key: 'EXAMS', label: 'EXAMS', icon: 'school-outline' },
    { key: 'LEAVE', label: 'LEAVE', icon: 'document-text-outline' },
    { key: 'PASS', label: 'PASS', icon: 'qr-code-outline' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top App Bar */}
      <View style={styles.appBar}>
        <View style={styles.brandRow}>
          <Text style={styles.appBarTitle}>SKED</Text>
          <Text style={styles.appBarDot}>.</Text>
        </View>

        <View style={styles.appBarActions}>
          <TouchableOpacity
            onPress={onRequestReSync}
            style={styles.iconBtn}
            accessibilityLabel="Sync UMS"
          >
            <Ionicons name="sync-outline" size={19} color={SkedColors.chalk} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowAbout(true)}
            style={styles.iconBtn}
            accessibilityLabel="About Developer"
          >
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={SkedColors.chalk}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={confirmLogout}
            style={styles.iconBtn}
            accessibilityLabel="Sign Out"
          >
            <Ionicons name="log-out-outline" size={19} color={SkedColors.slate} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Screen Body */}
      <View style={{ flex: 1 }}>
        {activeTab === 'HOME' && renderHomeTab()}
        {activeTab === 'CLASSES' && renderClassesTab()}
        {activeTab === 'EXAMS' && (
          <ExamScreen exams={exams} onRefresh={onRequestReSync} />
        )}
        {activeTab === 'LEAVE' && (
          <LeaveScreen
            balance={leaveBalance}
            profile={leaveProfile}
            records={leaveRecords}
            onLeaveSubmitted={(newRec, newPass) => {
              setLeaveRecords((prev) => [newRec, ...prev]);
              setGatePass(newPass);
            }}
            onOpenGatePass={() => setActiveTab('PASS')}
          />
        )}
        {activeTab === 'PASS' && (
          <LeaveSlipScreen
            gatePass={gatePass}
            profile={leaveProfile}
            onApplyLeave={() => setActiveTab('LEAVE')}
          />
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => setActiveTab(item.key)}
              style={styles.navItem}
            >
              <Ionicons
                name={item.icon}
                size={20}
                color={active ? SkedColors.blaze : SkedColors.slate}
              />
              <Text
                style={[styles.navLabel, active && styles.navLabelActive]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <AboutDeveloperModal
        visible={showAbout}
        onClose={() => setShowAbout(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SkedColors.ink,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SkedColors.rule,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  appBarTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 26,
    color: SkedColors.chalk,
    letterSpacing: 1,
  },
  appBarDot: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 26,
    color: SkedColors.blaze,
  },
  appBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 6,
    borderRadius: SkedRadius.input,
    backgroundColor: SkedColors.slab,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  todayTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 30,
    color: SkedColors.chalk,
    letterSpacing: 0.8,
  },
  todaySub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12.5,
    color: SkedColors.slate,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SkedColors.slab,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    borderRadius: SkedRadius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: SkedColors.onGoingGreen,
  },
  syncText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 11,
    color: SkedColors.slate,
  },
  sundayCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 28,
    alignItems: 'center',
    marginBottom: 14,
  },
  sundayEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  sundayHeadline: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 24,
    color: SkedColors.blaze,
    letterSpacing: 0.8,
  },
  sundaySub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
    textAlign: 'center',
    marginTop: 6,
  },
  spotlightCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 26, 0.5)',
    padding: 16,
    marginBottom: 12,
  },
  spotlightTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  nowBadgeText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  spotlightRoom: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 15,
    color: SkedColors.chalk,
  },
  spotlightCode: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 28,
    color: SkedColors.chalk,
  },
  spotlightDesc: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 13.5,
    color: SkedColors.slate,
    marginTop: 2,
  },
  spotlightTime: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12.5,
    color: SkedColors.slate,
    marginTop: 8,
  },
  allDoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 16,
    marginBottom: 12,
  },
  allDoneTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 18,
    color: SkedColors.chalk,
  },
  allDoneSub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12.5,
    color: SkedColors.slate,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
  },
  quickLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.7,
  },
  quickValue: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 22,
    color: SkedColors.chalk,
    marginTop: 4,
  },
  quickSub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 11.5,
    color: SkedColors.slate,
    marginTop: 2,
  },
  boardHeader: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.slate,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  emptyDayCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 20,
    alignItems: 'center',
  },
  emptyDayText: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
  },
  dayStripContainer: {
    maxHeight: 54,
    borderBottomWidth: 1,
    borderBottomColor: SkedColors.rule,
  },
  dayStrip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: SkedRadius.input,
    backgroundColor: SkedColors.slab,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  dayChipActive: {
    backgroundColor: SkedColors.blaze,
    borderColor: SkedColors.blaze,
  },
  dayChipText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.slate,
    letterSpacing: 0.6,
  },
  dayChipTextActive: {
    color: SkedColors.ink,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: SkedColors.slab,
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  navLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.5,
  },
  navLabelActive: {
    color: SkedColors.blaze,
  },
});
