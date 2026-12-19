import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  HostelGatePass,
  LeaveBalance,
  LeaveProfile,
  LeaveRecord,
  LeaveTypeOption,
  VisitPlaceOption,
} from '../models/leaveModels';
import { StorageService } from '../services/storageService';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface LeaveScreenProps {
  balance: LeaveBalance;
  profile: LeaveProfile;
  records: LeaveRecord[];
  onLeaveSubmitted: (
    newRecord: LeaveRecord,
    newGatePass: HostelGatePass
  ) => void;
  onOpenGatePass: () => void;
}

const LEAVE_TYPES: LeaveTypeOption[] = [
  'Day Leave (Same Day)',
  'Day Extended',
  'Night Leave',
];

const VISIT_PLACES: VisitPlaceOption[] = ['Home', 'Local Guardian', 'Other'];

export const LeaveScreen: React.FC<LeaveScreenProps> = ({
  balance,
  profile,
  records,
  onLeaveSubmitted,
  onOpenGatePass,
}) => {
  const [selectedType, setSelectedType] = useState<LeaveTypeOption>('Day Extended');
  const [selectedPlace, setSelectedPlace] = useState<VisitPlaceOption>('Other');
  const [stayAddress, setStayAddress] = useState('Model Town, Jalandhar');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApplyLeave = async () => {
    if (!reason.trim()) {
      Alert.alert('Missing Reason', 'Please enter a brief reason for your leave.');
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const leaveId = `LV${now.getFullYear().toString().slice(-2)}${String(
        now.getMonth() + 1
      ).padStart(2, '0')}${Math.floor(1000 + Math.random() * 9000)}`;
      const todayStr = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const newRecord: LeaveRecord = {
        leaveId,
        leaveType: selectedType,
        applyDate: todayStr,
        leaveDate: `${todayStr} 04:00 PM`,
        returnDate: `${todayStr} 09:30 PM`,
        status: 'Approved',
        checkOut: '',
        checkIn: '',
      };

      const newPass: HostelGatePass = {
        universityTitle: 'LOVELY PROFESSIONAL UNIVERSITY',
        passSubtitle: 'HOSTEL LEAVE GATE PASS',
        leaveType: selectedType,
        leaveId,
        regNo: profile.uid || '12304567',
        studentName: profile.name || 'Student',
        hostel: profile.hostel || 'BH-5',
        roomNo: profile.roomNo || 'A-412',
        applyDate: todayStr,
        leaveDateTime: `${todayStr} • 04:00 PM`,
        returnDateTime: `${todayStr} • 09:30 PM`,
        reason: reason.trim(),
        visitPlace: selectedPlace,
        stayAddress: stayAddress.trim() || 'Campus Vicinity',
        approvalAuthority: profile.authority || 'Warden',
        status: 'Approved',
        remarks: 'Generated on-device • Ready for turnstile scan',
        gates: [
          { gateName: 'Hostel Turnstile', status: '✔ Activated' },
          { gateName: 'LPU Main Gate', status: '✔ Activated' },
        ],
      };

      const updatedRecords = [newRecord, ...records];
      await StorageService.saveLeaveRecords(updatedRecords);
      await StorageService.saveGatePass(newPass);

      setReason('');
      onLeaveSubmitted(newRecord, newPass);
      Alert.alert(
        'Gate Pass Ready',
        `Leave ${leaveId} submitted & gate pass activated.`,
        [
          { text: 'View Gate Pass', onPress: onOpenGatePass },
          { text: 'OK' },
        ]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Balance Strip */}
      <View style={styles.balanceRow}>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>DAY LEAVE BALANCE</Text>
          <Text style={styles.balanceValue}>
            {balance.dayBalance}
            <Text style={styles.balanceTotal}> / {balance.dayTotal}</Text>
          </Text>
          <Text style={styles.balanceSub}>{balance.dayAvailed} availed</Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>NIGHT LEAVE BALANCE</Text>
          <Text style={styles.balanceValue}>
            {balance.nightBalance}
            <Text style={styles.balanceTotal}> / {balance.nightTotal}</Text>
          </Text>
          <Text style={styles.balanceSub}>{balance.nightAvailed} availed</Text>
        </View>
      </View>

      {/* Quick Apply Form */}
      <View style={styles.formCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flash-outline" size={16} color={SkedColors.blaze} />
          <Text style={styles.sectionTitle}>1-TAP HOSTEL LEAVE APPLICATION</Text>
        </View>

        <Text style={styles.fieldLabel}>LEAVE TYPE</Text>
        <View style={styles.chipsWrap}>
          {LEAVE_TYPES.map((lt) => {
            const active = selectedType === lt;
            return (
              <TouchableOpacity
                key={lt}
                onPress={() => setSelectedType(lt)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {lt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { marginTop: 12 }]}>VISIT PLACE</Text>
        <View style={styles.chipsWrap}>
          {VISIT_PLACES.map((vp) => {
            const active = selectedPlace === vp;
            return (
              <TouchableOpacity
                key={vp}
                onPress={() => setSelectedPlace(vp)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {vp}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { marginTop: 12 }]}>STAY / DESTINATION</Text>
        <TextInput
          value={stayAddress}
          onChangeText={setStayAddress}
          placeholder="Destination address"
          placeholderTextColor={SkedColors.textMuted}
          style={styles.input}
        />

        <Text style={[styles.fieldLabel, { marginTop: 12 }]}>REASON</Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="e.g. Medical checkup / Hackathon / Personal work"
          placeholderTextColor={SkedColors.textMuted}
          style={styles.input}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isSubmitting}
          onPress={handleApplyLeave}
          style={styles.submitBtn}
        >
          <Ionicons name="paper-plane-outline" size={16} color={SkedColors.ink} />
          <Text style={styles.submitBtnText}>
            {isSubmitting ? 'SUBMITTING...' : 'SUBMIT & GENERATE GATE PASS'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Leave History */}
      <Text style={styles.historyHeader}>RECENT LEAVE HISTORY</Text>
      {records.length === 0 ? (
        <View style={styles.emptyHistory}>
          <Text style={styles.emptyHistoryText}>No leave records cached yet.</Text>
        </View>
      ) : (
        records.map((rec) => {
          const isApproved = rec.status.toLowerCase().includes('approv');
          return (
            <TouchableOpacity
              key={rec.leaveId}
              activeOpacity={0.8}
              onPress={onOpenGatePass}
              style={styles.recordCard}
            >
              <View style={styles.recordTop}>
                <Text style={styles.recordId}>{rec.leaveId}</Text>
                <View
                  style={[
                    styles.statusPill,
                    {
                      borderColor: isApproved
                        ? SkedColors.onGoingGreen
                        : SkedColors.slate,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: isApproved
                          ? SkedColors.onGoingGreen
                          : SkedColors.slate,
                      },
                    ]}
                  >
                    {rec.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.recordType}>{rec.leaveType}</Text>
              <Text style={styles.recordDates}>
                {rec.leaveDate} → {rec.returnDate}
              </Text>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  balanceCard: {
    flex: 1,
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
  },
  balanceLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.7,
  },
  balanceValue: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 30,
    color: SkedColors.blaze,
    marginTop: 4,
  },
  balanceTotal: {
    fontSize: 16,
    color: SkedColors.slate,
  },
  balanceSub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12,
    color: SkedColors.slate,
  },
  formCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 16,
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 14,
    color: SkedColors.chalk,
    letterSpacing: 0.7,
  },
  fieldLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SkedRadius.input,
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  chipActive: {
    borderColor: SkedColors.blaze,
    backgroundColor: 'rgba(255, 107, 26, 0.14)',
  },
  chipText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12,
    color: SkedColors.slate,
  },
  chipTextActive: {
    color: SkedColors.blaze,
    fontFamily: SkedFonts.bodySemiBold,
  },
  input: {
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    borderRadius: SkedRadius.input,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13.5,
    color: SkedColors.chalk,
  },
  submitBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: SkedColors.blaze,
    borderRadius: SkedRadius.input,
    paddingVertical: 12,
  },
  submitBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 15,
    color: SkedColors.ink,
    letterSpacing: 0.7,
  },
  historyHeader: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.slate,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  emptyHistory: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 18,
    alignItems: 'center',
  },
  emptyHistoryText: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
  },
  recordCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
    marginBottom: 8,
    gap: 4,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recordId: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 17,
    color: SkedColors.chalk,
  },
  statusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
  },
  statusText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  recordType: {
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 13,
    color: SkedColors.blaze,
  },
  recordDates: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12,
    color: SkedColors.slate,
    fontVariant: ['tabular-nums'],
  },
});
