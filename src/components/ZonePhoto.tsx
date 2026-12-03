import { useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useZonePhotoUrl } from '@/lib/photos';

/**
 * The zone's photo over its default sketch (`children`). The photo fades in once
 * loaded; with no photo or no signal the sketch simply stays.
 */
export function ZonePhoto({
  zoneId,
  style,
  children,
}: {
  zoneId: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const url = useZonePhotoUrl(zoneId);
  return (
    <View style={style} pointerEvents="none">
      {children}
      {url && <Photo key={url} url={url} />}
    </View>
  );
}

function Photo({ url }: { url: string }) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Animated.Image
      source={{ uri: url }}
      style={[StyleSheet.absoluteFill, { opacity }]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
      onLoad={() =>
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start()
      }
      onError={() => setFailed(true)}
    />
  );
}
