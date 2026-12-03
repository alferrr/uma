import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CropTile, GreenStripes, ZoneAerial } from '@/components/art';
import { FadeIn } from '@/components/FadeIn';
import { ZonePhoto } from '@/components/ZonePhoto';
import {
  ChevronLeft,
  DropIcon,
  HistoryIcon,
  ImageIcon,
  PencilIcon,
  QrIcon,
  TrashIcon,
} from '@/components/icons';
import { IconButton } from '@/components/IconButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusIcon } from '@/components/status';
import { startSensor, type SensorState } from '@/lib/ble';
import { useCurrentFarm } from '@/lib/db';
import { canManageFarm, removeZone } from '@/lib/farms';
import { pickZonePhoto } from '@/lib/photos';
import { useT } from '@/lib/i18n';
import { useZoneById } from '@/lib/useZoneById';
import { moistureFromPercent, toneFor } from '@/lib/zones';
import { colors, fonts, statusColors } from '@/theme';

/** Screen 7 · Zone details */
export default function ZoneDetails() {
  const { id, sensor: autoSensor } = useLocalSearchParams<{ id: string; sensor?: string }>();
  const zone = useZoneById(id);
  const farm = useCurrentFarm();
  const canDelete = canManageFarm(farm);
  const insets = useSafeAreaInsets();
  const t = useT();
  const [sensor, setSensor] = useState<SensorState>('off');
  const stopSensor = useRef<(() => void) | null>(null);
  const [uploading, setUploading] = useState(false);
  useEffect(() => () => stopSensor.current?.(), []);
  // Opened by scanning the zone's QR: connect to its sensor straight away, once.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoSensor !== '1' || !zone || autoStarted.current) return;
    autoStarted.current = true;
    toggleSensor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSensor, zone?.id]);

  function toggleSensor() {
    if (!zone) return;
    if (stopSensor.current) {
      stopSensor.current();
      stopSensor.current = null;
      return;
    }
    stopSensor.current = startSensor(zone.id, (s) => {
      setSensor(s);
      if (s === 'off' || s === 'read' || s === 'unavailable' || s === 'failed')
        stopSensor.current = null;
      if (s === 'unavailable') Alert.alert(t.sensorUnavailable);
      if (s === 'failed') Alert.alert(t.sensorFailed);
    });
  }

  async function changePhoto() {
    if (!zone || uploading) return;
    setUploading(true);
    const error = await pickZonePhoto(zone.id).catch(() => 'failed' as const);
    setUploading(false);
    if (error) Alert.alert(t.photoFailed);
  }

  if (!zone) {
    return (
      <View style={[styles.missing, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.missingText}>{t.noZones}</Text>
        <PrimaryButton label={t.backNow} onPress={() => router.back()} />
      </View>
    );
  }

  function confirmDelete() {
    if (!zone) return;
    Alert.alert(t.deleteZoneTitle(zone.code), t.deleteZoneBody, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.deleteWord,
        style: 'destructive',
        onPress: async () => {
          const error = await removeZone(zone.id);
          if (error) Alert.alert(error === 'forbidden' ? t.ownersOnly : t.deleteFailed);
          else router.back();
        },
      },
    ]);
  }

  const last = zone.lastCheckedAt
    ? new Date(zone.lastCheckedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : null;
  const statusLine =
    zone.status === 'not_checked'
      ? t.status.not_checked
      : `${t.status[zone.status]} · ${zone.deadCount} ${t.dead}`;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ZonePhoto zoneId={zone.id} style={StyleSheet.absoluteFill}>
        <ZoneAerial style={StyleSheet.absoluteFill} />
      </ZonePhoto>

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <IconButton label={t.back} onPress={() => router.back()}>
          <ChevronLeft />
        </IconButton>
        <View style={styles.pill}>
          <View style={styles.pillThumb}>
            <GreenStripes />
          </View>
          <View>
            <Text style={styles.pillTitle}>{zone.code}</Text>
            <Text style={styles.pillSub}>
              {zone.area} · {zone.row}
            </Text>
          </View>
        </View>
      </View>

      {/* Location marker */}
      <View style={styles.marker} accessible={false}>
        <View style={styles.markerDot} />
      </View>

      <View style={[styles.sheet, { marginBottom: insets.bottom + 12 }]}>
        <View style={styles.head}>
          <View style={styles.thumb}>
            <GreenStripes />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.code} accessibilityRole="header">
              {zone.code}
            </Text>
            <Text style={styles.last} numberOfLines={2}>
              {last ? `${t.lastChecked}: ${last}` : t.never}
              {zone.lastCheckedBy ? ` · ${t.byName(zone.lastCheckedBy)}` : ''}
            </Text>
          </View>
          {sensor === 'reading' ? (
            <FadeIn style={styles.reading} key="reading">
              <ActivityIndicator color={colors.green} />
              <Text style={styles.readingSource}>{t.sensorReading}</Text>
            </FadeIn>
          ) : zone.reading ? (
            // A sensor reading wins over the last finger test: it is newer and exact.
            <FadeIn style={styles.reading} key={zone.reading.readAt}>
              <View style={styles.moisture}>
                <DropIcon size={18} color={colors.green} />
                <Text style={styles.moistureText}>
                  <Text style={styles.percent}>{Math.round(zone.reading.percent)}%</Text>{' '}
                  {t.moisture[moistureFromPercent(zone.reading.percent)]}
                </Text>
              </View>
              <Text style={styles.readingSource}>
                {zone.reading.sample
                  ? t.sampleData
                  : `${t.sensor} · ${new Date(zone.reading.readAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
              </Text>
            </FadeIn>
          ) : (
            zone.moisture && (
              <View style={styles.moisture}>
                <DropIcon size={18} color={colors.green} />
                <Text style={styles.moistureText}>{t.moisture[zone.moisture]}</Text>
              </View>
            )
          )}
        </View>

        <View style={styles.inner}>
          <CropTile tone={toneFor(zone.status)} style={StyleSheet.absoluteFill} />
          <View style={styles.innerBody}>
            <View style={styles.badge}>
              <StatusIcon status={zone.status} color={statusColors[zone.status]} size={17} />
              <Text style={styles.badgeText}>{statusLine}</Text>
            </View>
            {!!zone.plant && <Text style={styles.plant}>{zone.plant}</Text>}
            <PrimaryButton label={t.checkIn} onPress={() => router.push(`/check-in/${zone.id}`)} />
          </View>
        </View>
        <View style={styles.actions}>
          <Action
            icon={<HistoryIcon size={18} color={colors.green} />}
            label={t.history}
            color={colors.green}
            onPress={() => router.push(`/history/${zone.id}`)}
          />
          <Action
            icon={<DropIcon size={18} color={colors.green} />}
            label={
              {
                off: t.sensorConnect,
                searching: t.sensorSearching,
                connected: t.sensorLive,
                reading: t.sensorReading,
                read: t.sensorReadAgain,
                unavailable: t.sensorConnect,
                failed: t.sensorConnect,
              }[sensor]
            }
            color={colors.green}
            onPress={toggleSensor}
          />
          <Action
            icon={<QrIcon size={18} color={colors.green} />}
            label={t.qrCode}
            color={colors.green}
            onPress={() => router.push(`/qr/${zone.id}`)}
          />
          {canDelete && (
            <Action
              icon={<ImageIcon size={18} color={colors.green} />}
              label={uploading ? t.uploading : t.zonePhoto}
              color={colors.green}
              onPress={changePhoto}
            />
          )}
          {canDelete && (
            <Action
              icon={<PencilIcon size={18} color={colors.text} />}
              label={t.editZone}
              color={colors.text}
              onPress={() => router.push(`/add-zone?id=${zone.id}`)}
            />
          )}
          {canDelete && (
            <Action
              icon={<TrashIcon size={18} color={colors.danger} />}
              label={t.deleteZone}
              color={colors.danger}
              onPress={confirmDelete}
            />
          )}
        </View>
      </View>
    </View>
  );
}

function Action({
  icon,
  label,
  color,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
    >
      {icon}
      <Text style={[styles.actionText, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 6,
    paddingRight: 20,
    borderRadius: 34,
    backgroundColor: 'rgba(20,40,20,0.5)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pillThumb: { width: 50, height: 50, borderRadius: 25, overflow: 'hidden' },
  pillTitle: { fontFamily: fonts.semibold, fontSize: 19, color: colors.white },
  pillSub: { fontFamily: fonts.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  marker: {
    position: 'absolute',
    top: '48%',
    alignSelf: 'center',
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.green,
    borderWidth: 4,
    borderColor: colors.white,
  },
  sheet: {
    marginHorizontal: 14,
    padding: 18,
    borderRadius: 32,
    backgroundColor: colors.surface,
    gap: 16,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 60, height: 60, borderRadius: 30, overflow: 'hidden' },
  code: { fontFamily: fonts.medium, fontSize: 26, color: colors.text },
  last: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  moisture: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  moistureText: { fontFamily: fonts.regular, fontSize: 16, color: colors.text },
  percent: { fontFamily: fonts.semibold },
  reading: { alignItems: 'flex-end', gap: 2 },
  readingSource: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  inner: { borderRadius: 24, overflow: 'hidden' },
  innerBody: { padding: 14, gap: 14 },
  plant: { fontFamily: fonts.semibold, fontSize: 24, color: colors.white, marginLeft: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(20,40,20,0.5)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  badgeText: { fontFamily: fonts.regular, fontSize: 15, color: colors.white },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 6 },
  actionText: { fontFamily: fonts.medium, fontSize: 14 },
  missing: { flex: 1, padding: 24, gap: 20, backgroundColor: colors.bg },
  missingText: { fontFamily: fonts.regular, fontSize: 17, color: colors.text },
});
