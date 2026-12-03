import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from 'expo-network';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/lib/i18n';
import { syncNow } from '@/lib/sync';
import { colors, fonts } from '@/theme';

type Phase = 'offline' | 'syncing' | 'synced' | 'failed';

/** How long "synced" or "failed" stays before the pill slides away. */
const RESULT_MS = 2500;
/** Wait after the connection returns before syncing, so a flaky Wi-Fi join can settle. */
const SETTLE_MS = 5000;

/**
 * A small pill that slides down from the top: "You're offline" while there is no
 * internet, then "Syncing…" and the result once it comes back.
 */
export function NetworkPill() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase | null>(null);

  useEffect(() => {
    let live = true;
    let wasOffline = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onChange = (s: NetworkState) => {
      // Unknown until the first check: show nothing rather than flash "offline".
      const online = s.isInternetReachable ?? s.isConnected;
      if (online === undefined || !live) return;
      if (!online) {
        wasOffline = true;
        clearTimeout(timer);
        setPhase('offline');
        return;
      }
      if (!wasOffline) return;
      // Back online: hide the pill, wait for the connection to settle, then upload.
      wasOffline = false;
      setPhase(null);
      timer = setTimeout(() => {
        setPhase('syncing');
        syncNow().then((ok) => {
          if (!live || wasOffline) return; // dropped again mid-sync: keep showing offline
          setPhase(ok ? 'synced' : 'failed');
          timer = setTimeout(() => setPhase(null), RESULT_MS);
        });
      }, SETTLE_MS);
    };
    getNetworkStateAsync().then(onChange);
    const sub = addNetworkStateListener(onChange);
    return () => {
      live = false;
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  // Keep the last words on screen while the pill slides away.
  const [shown, setShown] = useState<Phase>('offline');
  if (phase && phase !== shown) setShown(phase);
  const label = {
    offline: t.youreOffline,
    syncing: t.syncing,
    synced: t.allSynced,
    failed: t.syncFailed,
  }[shown];

  const [slide] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(slide, {
      toValue: phase ? 1 : 0,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    if (phase) AccessibilityInfo.announceForAccessibility(label);
  }, [phase, label, slide]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          top: insets.top + 6,
          opacity: slide,
          transform: [
            { translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] }) },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          shown === 'offline' || shown === 'failed' ? styles.dark : styles.green,
        ]}
      >
        <View
          style={[
            styles.dot,
            {
              backgroundColor:
                shown === 'offline' || shown === 'failed' ? colors.orange : colors.white,
            },
          ]}
        />
        <Text style={styles.text} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 100 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '86%',
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  dark: { backgroundColor: colors.text },
  green: { backgroundColor: colors.green },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.white },
});
