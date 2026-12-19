import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';
import { AboutDeveloperModal } from '../components/AboutDeveloperModal';

interface LoginScreenProps {
  initialUserId?: string;
  initialError?: string;
  onStartLogin: (userId: string, password: string) => void;
  onDemoMode: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialUserId = '',
  initialError = '',
  onStartLogin,
  onDemoMode,
}) => {
  const [userId, setUserId] = useState(initialUserId);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [showAbout, setShowAbout] = useState(false);

  const handleSubmit = () => {
    const uid = userId.trim();
    if (!uid) {
      setError('Please enter your registration number');
      return;
    }
    if (!password) {
      setError('Please enter your UMS password');
      return;
    }
    setError('');
    onStartLogin(uid, password);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={styles.onDevicePill}>
              <View style={styles.pulseDot} />
              <Text style={styles.onDeviceText}>100% ON-DEVICE</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowAbout(true)}
              style={styles.infoIconBtn}
            >
              <Ionicons name="information-circle-outline" size={20} color={SkedColors.slate} />
            </TouchableOpacity>
          </View>

          {/* Brand Hero */}
          <View style={styles.brandBlock}>
            <View style={styles.logoRow}>
              <Text style={styles.logoText}>SKED</Text>
              <Text style={styles.logoDot}>.</Text>
            </View>
            <Text style={styles.tagline}>NEVER MISS A CLASS AGAIN</Text>
            <Text style={styles.subtitle}>
              Live departures board, exam radar, and instant Code-128 hostel gate pass —
              zero proxy servers, zero LPU Touch session conflicts.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.inputLabel}>REGISTRATION NUMBER</Text>
            <TextInput
              value={userId}
              onChangeText={setUserId}
              placeholder="e.g. 12304567"
              placeholderTextColor={SkedColors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="default"
              style={styles.input}
            />

            <Text style={[styles.inputLabel, { marginTop: 14 }]}>UMS PASSWORD</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your UMS password"
                placeholderTextColor={SkedColors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={[styles.input, { flex: 1, borderWidth: 0 }]}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={SkedColors.slate}
                />
              </TouchableOpacity>
            </View>

            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={SkedColors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleSubmit}
              style={styles.primaryBtn}
            >
              <Ionicons name="shield-checkmark-outline" size={18} color={SkedColors.ink} />
              <Text style={styles.primaryBtnText}>SIGN IN VIA UMS</Text>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>INTERVIEW / PREVIEW</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onDemoMode}
              style={styles.demoBtn}
            >
              <Ionicons name="flash-outline" size={17} color={SkedColors.blaze} />
              <Text style={styles.demoBtnText}>EXPLORE DEMO MODE</Text>
            </TouchableOpacity>
          </View>

          {/* Privacy Footer */}
          <View style={styles.footer}>
            <Ionicons name="lock-closed-outline" size={13} color={SkedColors.slate} />
            <Text style={styles.footerText}>
              Credentials never leave your device. Parsed directly on-phone.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AboutDeveloperModal visible={showAbout} onClose={() => setShowAbout(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SkedColors.ink,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  onDevicePill: {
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
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: SkedColors.onGoingGreen,
  },
  onDeviceText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.chalk,
    letterSpacing: 0.6,
  },
  infoIconBtn: {
    padding: 6,
  },
  brandBlock: {
    marginTop: 28,
    marginBottom: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 54,
    color: SkedColors.chalk,
    letterSpacing: 1.5,
  },
  logoDot: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 54,
    color: SkedColors.blaze,
  },
  tagline: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 16,
    color: SkedColors.blaze,
    letterSpacing: 1.2,
    marginTop: -4,
  },
  subtitle: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: SkedColors.slate,
    marginTop: 10,
  },
  card: {
    backgroundColor: SkedColors.slab,
    borderRadius: SkedRadius.card,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    padding: 18,
  },
  inputLabel: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 12,
    color: SkedColors.slate,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    borderRadius: SkedRadius.input,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 14,
    color: SkedColors.chalk,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
    borderRadius: SkedRadius.input,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 77, 0.35)',
    borderRadius: SkedRadius.input,
    padding: 10,
    marginTop: 12,
  },
  errorText: {
    flex: 1,
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 12.5,
    color: SkedColors.error,
  },
  primaryBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: SkedColors.blaze,
    borderRadius: SkedRadius.input,
    paddingVertical: 13,
  },
  primaryBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 16,
    color: SkedColors.ink,
    letterSpacing: 0.8,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: SkedColors.rule,
  },
  dividerText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 11,
    color: SkedColors.slate,
    letterSpacing: 0.8,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 26, 0.45)',
    borderRadius: SkedRadius.input,
    paddingVertical: 12,
  },
  demoBtnText: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 15,
    color: SkedColors.blaze,
    letterSpacing: 0.8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
    paddingBottom: 6,
  },
  footerText: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 12,
    color: SkedColors.slate,
  },
});
