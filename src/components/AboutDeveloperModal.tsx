import React from 'react';
import {
  Linking,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface AboutDeveloperModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({
  visible,
  onClose,
}) => {
  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          {/* Top Row */}
          <View style={styles.topRow}>
            <View style={styles.titleRow}>
              <View style={styles.dot} />
              <Text style={styles.sectionLabel}>ABOUT DEVELOPER</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={20} color={SkedColors.slate} />
            </TouchableOpacity>
          </View>

          {/* Profile */}
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>TS</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.devName}>Tanish Sarkar</Text>
              <Text style={styles.devRole}>Creator & Developer • LPU</Text>
            </View>
          </View>

          {/* Bio Card */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>100% ON-DEVICE ARCHITECTURE</Text>
            <Text style={styles.infoBody}>
              Sked runs entirely on your phone with zero external proxy servers.
              Authentication, HTML timetable parsing, exam radar, and Code-128
              gate pass generation execute locally in sandboxed storage.
            </Text>
          </View>

          {/* Social Links */}
          <View style={styles.linksRow}>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => openUrl('https://github.com/tanishsarkar28')}
            >
              <Ionicons name="logo-github" size={16} color={SkedColors.chalk} />
              <Text style={styles.linkText}>GitHub</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => openUrl('https://www.linkedin.com/in/tanishsarkar28/')}
            >
              <Ionicons name="logo-linkedin" size={16} color={SkedColors.chalk} />
              <Text style={styles.linkText}>LinkedIn</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => openUrl('https://sked-gold.vercel.app/')}
            >
              <Ionicons name="globe-outline" size={16} color={SkedColors.blaze} />
              <Text style={[styles.linkText, { color: SkedColors.blaze }]}>Web</Text>
            </TouchableOpacity>
          </View>

          {/* Version Footer */}
          <View style={styles.footer}>
            <Text style={styles.versionText}>SKED v1.7.6 • React Native</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.sheet,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: SkedColors.blaze,
  },
  sectionLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 13,
    color: SkedColors.blaze,
    letterSpacing: 0.6,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SkedColors.ink,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 26, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 20,
    color: SkedColors.blaze,
  },
  devName: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 22,
    color: SkedColors.chalk,
  },
  devRole: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13,
    color: SkedColors.slate,
  },
  infoBox: {
    backgroundColor: SkedColors.ink,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 12,
    marginBottom: 16,
  },
  infoTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.chalk,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  infoBody: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: SkedColors.slate,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  linkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    borderRadius: SkedRadius.input,
    paddingVertical: 9,
  },
  linkText: {
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 12,
    color: SkedColors.chalk,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: SkedColors.rule,
    paddingTop: 12,
    alignItems: 'center',
  },
  versionText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.slate,
    letterSpacing: 0.8,
  },
});
