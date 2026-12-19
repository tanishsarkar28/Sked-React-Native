import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { parseTimetableHtml } from '../services/timetableParser';
import { StorageService } from '../services/storageService';
import { SkedColors, SkedFonts, SkedRadius } from '../theme/theme';

interface UmsAuthBridgeModalProps {
  visible: boolean;
  userId: string;
  password?: string;
  onDismiss: () => void;
  onSuccess: (syncedUserId: string) => void;
  onError: (message: string) => void;
}

const UMS_LOGIN_URL = 'https://ums.lpu.in/lpuums/';

export const UmsAuthBridgeModal: React.FC<UmsAuthBridgeModalProps> = ({
  visible,
  userId,
  password = '',
  onDismiss,
  onSuccess,
  onError,
}) => {
  const [statusText, setStatusText] = useState('Connecting directly to LPU UMS...');
  const [isLoading, setIsLoading] = useState(true);

  const injectedBridgeJs = `
    (function() {
      try {
        var uidInput = document.querySelector('#txtU, input[name*="txtU"]');
        var pwdInput = document.querySelector('#TxtpwdAutoId_8767, input[type="password"]');
        if (uidInput && !uidInput.value && ${JSON.stringify(userId)}) {
          uidInput.value = ${JSON.stringify(userId)};
        }
        if (pwdInput && !pwdInput.value && ${JSON.stringify(password)}) {
          pwdInput.value = ${JSON.stringify(password)};
        }
        var html = document.documentElement ? document.documentElement.outerHTML : '';
        if (html && (html.indexOf('TimeTable') !== -1 || html.indexOf('CourseCode') !== -1 || html.indexOf('StudentDashboard') !== -1)) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'UMS_HTML', html: html }));
        }
      } catch (e) {}
    })();
    true;
  `;

  const handleWebMessage = async (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'UMS_HTML' && typeof payload.html === 'string') {
        const parsed = parseTimetableHtml(payload.html);
        if (parsed.length > 0) {
          await StorageService.saveTimetable(parsed);
          await StorageService.setUserId(userId);
          await StorageService.setLastSyncTimestamp(Date.now());
          onSuccess(userId);
        }
      }
    } catch {
      onError('Failed to parse UMS response.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onDismiss}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.dot} />
            <View>
              <Text style={styles.headerTitle}>ON-DEVICE UMS SSO BRIDGE</Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {statusText}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={onDismiss} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={SkedColors.chalk} />
          </TouchableOpacity>
        </View>

        {/* Privacy Strip */}
        <View style={styles.privacyStrip}>
          <Ionicons name="shield-checkmark" size={14} color={SkedColors.onGoingGreen} />
          <Text style={styles.privacyText}>
            Direct TLS session to ums.lpu.in • Zero external servers • LPU Touch safe
          </Text>
        </View>

        {/* WebView */}
        <View style={styles.webWrap}>
          {isLoading && (
            <View style={styles.loaderOverlay}>
              <ActivityIndicator size="small" color={SkedColors.blaze} />
            </View>
          )}
          <WebView
            source={{ uri: UMS_LOGIN_URL }}
            injectedJavaScript={injectedBridgeJs}
            onMessage={handleWebMessage}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => {
              setIsLoading(false);
              setStatusText('Complete captcha / sign-in inside UMS to sync');
            }}
            style={styles.webview}
            javaScriptEnabled
            domStorageEnabled
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SkedColors.ink,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: SkedColors.slab,
    borderBottomWidth: 1,
    borderBottomColor: SkedColors.rule,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: SkedColors.blaze,
  },
  headerTitle: {
    fontFamily: SkedFonts.displayBold,
    fontSize: 15,
    color: SkedColors.chalk,
    letterSpacing: 0.5,
  },
  headerSub: {
    fontFamily: SkedFonts.bodyRegular,
    fontSize: 11.5,
    color: SkedColors.slate,
  },
  closeBtn: {
    padding: 6,
    borderRadius: SkedRadius.input,
    backgroundColor: SkedColors.ink,
    borderWidth: 1,
    borderColor: SkedColors.rule,
  },
  privacyStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#101914',
    borderBottomWidth: 1,
    borderBottomColor: SkedColors.rule,
  },
  privacyText: {
    fontFamily: SkedFonts.bodyMedium,
    fontSize: 11.5,
    color: SkedColors.onGoingGreen,
  },
  webWrap: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: SkedColors.ink,
    padding: 8,
    borderRadius: 999,
  },
});
