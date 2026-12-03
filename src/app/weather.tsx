import { Link, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SunsetField } from '@/components/art';
import { ChevronLeft, DropIcon, UmbrellaIcon, WindIcon } from '@/components/icons';
import { IconButton } from '@/components/IconButton';
import { LivePill } from '@/components/SunsetPanel';
import { ConditionIcon } from '@/components/WeatherCard';
import { DATE_LOCALE, useLanguage, useT } from '@/lib/i18n';
import { hourLabel } from '@/lib/time';
import { useWeather } from '@/lib/weather';
import { colors, fonts } from '@/theme';

const temp = (c: number) => `${Math.round(c)}°`;
const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Weather page, opened from the Home weather card: now, the next 24 hours and 7 days. */
export default function WeatherScreen() {
  const t = useT();
  const lang = useLanguage() ?? 'en';
  const insets = useSafeAreaInsets();
  const { weather: w, loading, stale, refresh } = useWeather();
  const [refreshing, setRefreshing] = useState(false);

  async function pull() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  if (!w) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 8 }]}>
        <IconButton label={t.back} onPress={() => router.back()} variant="light">
          <ChevronLeft color={colors.text} />
        </IconButton>
        <View style={styles.emptyBody}>
          {loading ? (
            <ActivityIndicator color={colors.green} />
          ) : (
            <Text style={styles.muted}>{t.weatherUnavailable}</Text>
          )}
        </View>
      </View>
    );
  }

  // Noon avoids the date slipping a day in time zones west of the farm.
  const dayName = (date: string, i: number) =>
    i === 0
      ? t.today
      : new Date(`${date}T12:00`).toLocaleDateString(DATE_LOCALE[lang], { weekday: 'short' });
  const weekLow = Math.min(...w.days.map((d) => d.lowC));
  const weekHigh = Math.max(...w.days.map((d) => d.highC));
  const pos = (c: number) => ((c - weekLow) / Math.max(1, weekHigh - weekLow)) * 100;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
    >
      <StatusBar style="light" />

      {/* The Home card zooms into this block on iOS 18+. */}
      <Link.AppleZoomTarget>
        <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
          <SunsetField style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, styles.shade]} />
          <IconButton label={t.back} onPress={() => router.back()}>
            <ChevronLeft />
          </IconButton>
          <View
            style={styles.now}
            accessible
            accessibilityLabel={`${t.weather}, ${t.weatherPlace}, ${temp(w.tempC)}, ${t.conditions[w.condition]}`}
          >
            <Text style={styles.place}>
              {t.weather} · {t.weatherPlace}
            </Text>
            <Text style={styles.big}>{temp(w.tempC)}</Text>
            <View style={styles.condRow}>
              <ConditionIcon condition={w.condition} isDay={w.isDay} size={22} color="#F3D27A" />
              <Text style={styles.cond}>{t.conditions[w.condition]}</Text>
            </View>
            <Text style={styles.range}>
              H {temp(w.highC)} · L {temp(w.lowC)}
            </Text>
          </View>
          <View style={styles.pill}>
            <LivePill
              offline={stale}
              text={`${stale ? t.offline : t.live} · ${clock(w.fetchedAt)}`}
            />
          </View>
        </View>
      </Link.AppleZoomTarget>

      <View style={styles.stats}>
        <Stat
          icon={<DropIcon size={20} color={colors.green} />}
          label={t.humidity}
          value={`${w.humidity}%`}
        />
        <Stat
          icon={<WindIcon size={20} color={colors.green} />}
          label={t.wind}
          value={`${Math.round(w.windKmh)} km/h`}
        />
        <Stat
          icon={<UmbrellaIcon size={20} color={colors.green} />}
          label={t.rainToday}
          value={`${w.rainChance}%`}
        />
      </View>

      <Text style={styles.section}>{t.next24Hours}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hours}
      >
        {w.hours.map((h, i) => (
          <View
            key={i}
            style={[styles.hour, i === 0 && styles.hourNow]}
            accessible
            accessibilityLabel={`${hourLabel(Number(h.hour))}, ${temp(h.tempC)}, ${t.conditions[h.condition]}`}
          >
            <Text style={[styles.hourText, i === 0 && styles.onOrange]}>
              {hourLabel(Number(h.hour))}
            </Text>
            <ConditionIcon
              condition={h.condition}
              isDay={h.isDay}
              size={22}
              color={i === 0 ? colors.white : colors.green}
            />
            <Text style={[styles.hourTemp, i === 0 && styles.onOrange]}>{temp(h.tempC)}</Text>
          </View>
        ))}
      </ScrollView>

      <Text style={styles.section}>{t.next7Days}</Text>
      <View style={styles.card}>
        {w.days.map((d, i) => (
          <View
            key={d.date}
            style={[styles.day, i < w.days.length - 1 && styles.divider]}
            accessible
            accessibilityLabel={`${dayName(d.date, i)}, ${t.conditions[d.condition]}, ${temp(d.lowC)} – ${temp(d.highC)}, ${t.conditions.rain} ${d.rainChance}%`}
          >
            <Text style={styles.dayName}>{dayName(d.date, i)}</Text>
            <ConditionIcon condition={d.condition} isDay size={22} color={colors.green} />
            <View style={styles.rain}>
              <UmbrellaIcon size={13} color={colors.muted} />
              <Text style={styles.rainText}>{d.rainChance}%</Text>
            </View>
            <Text style={styles.low}>{temp(d.lowC)}</Text>
            <View style={styles.track}>
              <View
                style={[styles.fill, { left: `${pos(d.lowC)}%`, right: `${100 - pos(d.highC)}%` }]}
              />
            </View>
            <Text style={styles.high}>{temp(d.highC)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  shade: { backgroundColor: 'rgba(27,22,13,0.55)' },
  now: { marginTop: 18 },
  place: { fontFamily: fonts.regular, fontSize: 15, color: 'rgba(255,255,255,0.9)' },
  big: { fontFamily: fonts.medium, fontSize: 92, lineHeight: 104, color: colors.white },
  condRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cond: { fontFamily: fonts.medium, fontSize: 20, color: colors.white },
  range: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, color: 'rgba(255,255,255,0.85)' },
  pill: { marginTop: 18, alignSelf: 'flex-start' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 18, marginHorizontal: 18 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  statValue: { fontFamily: fonts.semibold, fontSize: 19, color: colors.text },
  statLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  section: {
    marginTop: 26,
    marginBottom: 10,
    marginHorizontal: 22,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  hours: { gap: 8, paddingHorizontal: 18 },
  hour: {
    width: 66,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 26,
    backgroundColor: colors.surface,
  },
  hourNow: { backgroundColor: colors.orange },
  hourText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  hourTemp: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  onOrange: { color: colors.white },
  card: { marginHorizontal: 18, borderRadius: 24, backgroundColor: colors.surface },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#DADAD4' },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dayName: { width: 64, fontFamily: fonts.medium, fontSize: 16, color: colors.text },
  rain: { width: 48, flexDirection: 'row', alignItems: 'center', gap: 3 },
  rainText: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  low: {
    width: 34,
    textAlign: 'right',
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.muted,
  },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#ECECE7' },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  high: { width: 34, fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  empty: { flex: 1, paddingHorizontal: 22, backgroundColor: colors.bg },
  emptyBody: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { fontFamily: fonts.regular, fontSize: 16, color: colors.muted },
});
