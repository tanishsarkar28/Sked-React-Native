import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { HostelGatePass, LeaveProfile } from '../models/leaveModels';
import { BarcodeSvg } from '../components/BarcodeSvg';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface LeaveSlipScreenProps {
  gatePass: HostelGatePass;
  profile: LeaveProfile;
  onApplyLeave: () => void;
}

type SlipMode = 'DIGITAL' | 'PORTAL';

export const LeaveSlipScreen: React.FC<LeaveSlipScreenProps> = ({
  gatePass,
  profile,
  onApplyLeave,
}) => {
  const [mode, setMode] = useState<SlipMode>('DIGITAL');
  const [liveTime, setLiveTime] = useState('');
  const [liveDate, setLiveDate] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setLiveTime(
        now
          .toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          })
          .toUpperCase()
      );
      setLiveDate(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const hasPass = Boolean(gatePass.leaveId);

  return (
    <View style={{ flex: 1 }}>
      {/* Mode Switcher */}
      <View style={styles.modeBar}>
        <TouchableOpacity
          onPress={() => setMode('DIGITAL')}
          style={[styles.modeBtn, mode === 'DIGITAL' && styles.modeBtnActive]}
        >
          <Text
            style={[
              styles.modeBtnText,
              mode === 'DIGITAL' && styles.modeBtnTextActive,
            ]}
          >
            DIGITAL GATE PASS
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('PORTAL')}
          style={[styles.modeBtn, mode === 'PORTAL' && styles.modeBtnActive]}
        >
          <Text
            style={[
              styles.modeBtnText,
              mode === 'PORTAL' && styles.modeBtnTextActive,
            ]}
          >
            UMS PORTAL VIEW
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'PORTAL' ? (
        <WebView
          source={{
            uri: 'https://ums.lpu.in/lpuums/frmHostelLeaveSlip.aspx',
          }}
          style={{ flex: 1, backgroundColor: '#FFFFFF' }}
        />
      ) : !hasPass ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyCard}>
            <Ionicons name="qr-code-outline" size={34} color={SkedColors.blaze} />
            <Text style={styles.emptyTitle}>NO ACTIVE GATE PASS</Text>
            <Text style={styles.emptySub}>
              Apply for a hostel leave to generate an offline-ready Code-128
              turnstile gate pass.
            </Text>
            <TouchableOpacity onPress={onApplyLeave} style={styles.applyBtn}>
              <Text style={styles.applyBtnText}>APPLY LEAVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Live Security Clock */}
          <View style={styles.clockCard}>
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.liveLabel}>LIVE VERIFIED PASS</Text>
            </View>
            <Text style={styles.liveTime}>{liveTime}</Text>
            <Text style={styles.liveDate}>{liveDate}</Text>
          </View>

          {/* Official Digital Gate Pass */}
          <View style={styles.passCard}>
            <View style={styles.passHeader}>
              <Text style={styles.uniTitle}>{gatePass.universityTitle}</Text>
              <Text style={styles.passSub}>{gatePass.passSubtitle}</Text>
            </View>

            <View style={styles.idRow}>
              <View>
                <Text style={styles.metaLabel}>LEAVE ID</Text>
                <Text style={styles.leaveId}>{gatePass.leaveId}</Text>
              </View>
              <View style={styles.approvedPill}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={SkedColors.onGoingGreen}
                />
                <Text style={styles.approvedText}>
                  {(gatePass.status || 'APPROVED').toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>STUDENT NAME</Text>
                <Text style={styles.metaVal}>
                  {gatePass.studentName || profile.name || 'Student'}
                </Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>REG. NO</Text>
                <Text style={styles.metaVal}>
                  {gatePass.regNo || profile.uid}
                </Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>HOSTEL & ROOM</Text>
                <Text style={styles.metaVal}>
                  {gatePass.hostel || profile.hostel} •{' '}
                  {gatePass.roomNo || profile.roomNo}
                </Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>LEAVE TYPE</Text>
                <Text style={[styles.metaVal, { color: SkedColors.blaze }]}>
                  {gatePass.leaveType}
                </Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>DEPARTURE</Text>
                <Text style={styles.metaVal}>{gatePass.leaveDateTime}</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>RETURN</Text>
                <Text style={styles.metaVal}>{gatePass.returnDateTime}</Text>
              </View>
            </View>

            {/* Barcode Section */}
            <View style={styles.barcodeSection}>
              <Text style={styles.barcodeCaption}>
                SCAN AT HOSTEL / MAIN GATE TURNSTILE
              </Text>
              <BarcodeSvg value={gatePass.leaveId} />
            </View>

            {/* Activated Gates */}
            {gatePass.gates.length > 0 && (
              <View style={styles.gatesList}>
                {gatePass.gates.map((g, i) => (
                  <View key={i} style={styles.gateRow}>
                    <Text style={styles.gateName}>{g.gateName}</Text>
                    <Text style={styles.gateStatus}>{g.status}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  modeBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.input,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 3,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: SkedColors.blaze,
  },
  modeBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.slate,
    letterSpacing: 0.6,
  },
  modeBtnTextActive: {
    color: SkedColors.ink,
  },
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
  applyBtn: {
    marginTop: 6,
    backgroundColor: SkedColors.blaze,
    borderRadius: SkedRadius.input,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  applyBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 14,
    color: SkedColors.ink,
    letterSpacing: 0.6,
  },
  clockCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: SkedColors.onGoingGreen,
  },
  liveLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.onGoingGreen,
    letterSpacing: 0.8,
  },
  liveTime: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 32,
    color: SkedColors.chalk,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  liveDate: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12,
    color: SkedColors.slate,
  },
  passCard: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 26, 0.5)',
    padding: 16,
  },
  passHeader: {
    borderBottomWidth: 1,
    borderBottomColor: SkedColors.rule,
    paddingBottom: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  uniTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 16,
    color: SkedColors.chalk,
    letterSpacing: 0.8,
  },
  passSub: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.blaze,
    letterSpacing: 1,
    marginTop: 2,
  },
  idRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  leaveId: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 22,
    color: SkedColors.chalk,
    letterSpacing: 0.8,
  },
  approvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: SkedColors.onGoingGreen,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  approvedText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.onGoingGreen,
    letterSpacing: 0.6,
  },
  grid: {
    gap: 10,
    marginBottom: 16,
  },
  gridItem: {
    gap: 2,
  },
  metaLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 10.5,
    color: SkedColors.slate,
    letterSpacing: 0.7,
  },
  metaVal: {
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 13.5,
    color: SkedColors.chalk,
  },
  barcodeSection: {
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
    gap: 8,
  },
  barcodeCaption: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.8,
  },
  gatesList: {
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
    paddingTop: 10,
    gap: 6,
  },
  gateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gateName: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12.5,
    color: SkedColors.slate,
  },
  gateStatus: {
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 12,
    color: SkedColors.onGoingGreen,
  },
});
