import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { GreenStripes } from '@/components/art';
import { AuthLayout } from '@/components/AuthLayout';
import {
  ChevronLeft,
  ChevronRight,
  DropIcon,
  GlobeIcon,
  LogOutIcon,
  PinIcon,
  SyncIcon,
} from '@/components/icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TextField } from '@/components/TextField';
import { getUser, signOut, updateName } from '@/lib/auth';
import { fetchDemoLevel, saveDemoLevel } from '@/lib/ble';
import { useCurrentFarm, useFarms, useUnsyncedCount } from '@/lib/db';
import { useLanguage, useT } from '@/lib/i18n';
import { syncNow } from '@/lib/sync';
import { colors, fonts } from '@/theme';

const LANGUAGE_NAMES = { ceb: 'Cebuano', en: 'English', tl: 'Tagalog' } as const;

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join('') || 'U'
  );
}

// Only this account sees the live demo level control (for pitches), so testers can't stumble on it.
const DEMO_LEVEL_EMAIL = 'alfzmercado240@gmail.com';

/** Profile and settings: account, language, farms, sync and sign out. */
export default function Profile() {
  const t = useT();
  const lang = useLanguage() ?? 'en';
  const user = getUser();
  const farm = useCurrentFarm();
  const farmCount = useFarms().length;
  const pending = useUnsyncedCount();

  const [name, setName] = useState(user?.name ?? '');
  const [nameMsg, setNameMsg] = useState<{ text: string; ok: boolean }>();
  const [savingName, setSavingName] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);
  // The shared simulator level in the database: null is off, undefined is still loading.
  const [level, setLevel] = useState<number | null>();
  const canSetLevel = user?.contact.toLowerCase() === DEMO_LEVEL_EMAIL;
  useEffect(() => {
    if (canSetLevel) fetchDemoLevel().then(setLevel);
  }, [canSetLevel]);
  async function saveLevel(next: number | null) {
    setLevel(next);
    if (await saveDemoLevel(next)) return;
    Alert.alert('Could not save the demo level. Check the connection and try again.');
    fetchDemoLevel().then(setLevel);
  }

  const changed = name.trim() !== (user?.name ?? '');

  async function saveName() {
    if (!name.trim()) {
      setNameMsg({ text: t.nameRequired, ok: false });
      return;
    }
    setSavingName(true);
    try {
      await updateName(name);
      setNameMsg({ text: t.nameSaved, ok: true });
    } catch {
      setNameMsg({ text: t.nameSaveFailed, ok: false });
    } finally {
      setSavingName(false);
    }
  }

  async function sync() {
    setSyncing(true);
    setSyncFailed(!(await syncNow()));
    setSyncing(false);
  }

  async function logOut() {
    await signOut();
    // Clear the signed-in screens so Back can't return to them, then go to Sign in.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/sign-in');
  }

  return (
    <AuthLayout
      heroRatio={0.3}
      art={<GreenStripes />}
      hero={
        <>
          <StatusBar style="light" />
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel={t.back}
            hitSlop={8}
          >
            <ChevronLeft />
          </Pressable>
          <View style={styles.heroRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(user?.name ?? '')}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
                {t.profile}
              </Text>
              <Text style={styles.sub}>{t.profileSub}</Text>
            </View>
          </View>
        </>
      }
    >
      <Text style={styles.section}>{t.account}</Text>
      <TextField
        placeholder={t.nameLabel}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setNameMsg(undefined);
        }}
        autoCapitalize="words"
        textContentType="name"
        returnKeyType="done"
        onSubmitEditing={saveName}
        error={nameMsg && !nameMsg.ok ? nameMsg.text : undefined}
      />
      {nameMsg?.ok && <Text style={styles.ok}>{nameMsg.text}</Text>}
      {changed && (
        <View style={styles.saveName}>
          <PrimaryButton label={t.saveName} onPress={saveName} loading={savingName} />
        </View>
      )}

      <View style={styles.card}>
        <InfoRow label={t.contactLabel} value={user?.contact || '—'} />
        <InfoRow label={t.roleLabel} value={t.roles[user?.role ?? 'owner']} last />
      </View>

      <Text style={styles.section}>{t.farmsTitle}</Text>
      <View style={styles.card}>
        <NavRow
          icon={<GlobeIcon size={22} color={colors.green} />}
          label={t.language}
          value={LANGUAGE_NAMES[lang]}
          onPress={() => router.push('/language')}
        />
        <NavRow
          icon={<PinIcon size={22} color={colors.green} />}
          label={t.manageFarms}
          value={farm ? `${farm.name}${farmCount > 1 ? ` +${farmCount - 1}` : ''}` : t.noFarmsYet}
          onPress={() => router.push('/farms')}
          last
        />
      </View>

      <Text style={styles.section}>{t.syncTitle}</Text>
      <View style={styles.card}>
        <View style={styles.syncRow}>
          <SyncIcon size={22} color={colors.green} />
          <Text style={[styles.syncText, syncFailed && styles.syncError]}>
            {syncFailed ? t.syncFailed : pending === 0 ? t.allSynced : t.notSynced(pending)}
          </Text>
          <Pressable
            onPress={sync}
            disabled={syncing}
            accessibilityRole="button"
            style={({ pressed }) => [styles.syncBtn, (pressed || syncing) && { opacity: 0.7 }]}
          >
            <Text style={styles.syncBtnText}>{syncing ? t.syncing : t.syncNow}</Text>
          </Pressable>
        </View>
      </View>

      {/* The sensor simulator: only the demo account sees it, so evaluators never do. */}
      {canSetLevel && (
        <>
          <Text style={styles.section}>{t.demoTitle}</Text>
          <View style={styles.card}>
            <View style={styles.nav}>
              <DropIcon size={22} color={colors.green} />
              <View style={{ flex: 1 }}>
                {/* English only: a pitch tool for one account, not a worker-facing setting. */}
                <Text style={styles.navLabel}>Simulate sensor</Text>
                <Text style={styles.hint}>
                  For every phone. Their sensor button reads the level below, no ESP32 needed.
                </Text>
              </View>
              <Switch
                value={level != null}
                disabled={level === undefined}
                onValueChange={(on) => saveLevel(on ? 50 : null)}
                trackColor={{ true: colors.green }}
                accessibilityLabel="Simulate sensor"
              />
            </View>
            {level != null && (
              <View style={styles.levelRow}>
                <View style={styles.levelHead}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.navLabel}>Moisture level</Text>
                    <Text style={styles.hint}>
                      Saved when you let go. The next reading uses it.
                    </Text>
                  </View>
                  <Text style={styles.levelValue}>{level}%</Text>
                </View>
                <LevelSlider value={level} onChange={setLevel} onDone={saveLevel} />
              </View>
            )}
          </View>
        </>
      )}

      <Pressable
        onPress={logOut}
        accessibilityRole="button"
        style={({ pressed }) => [styles.signOut, pressed && { opacity: 0.7 }]}
      >
        <LogOutIcon size={20} color={colors.danger} />
        <Text style={styles.signOutText}>{t.signOut}</Text>
      </Pressable>

      <Text style={styles.version}>
        {t.versionLabel} {Constants.expoConfig?.version ?? '1.0.0'}
      </Text>
    </AuthLayout>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View
      style={[styles.info, !last && styles.divider]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function NavRow({
  icon,
  label,
  value,
  onPress,
  last,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.nav, !last && styles.divider, pressed && { opacity: 0.7 }]}
    >
      {icon}
      <Text style={styles.navLabel}>{label}</Text>
      <Text style={styles.navValue} numberOfLines={1}>
        {value}
      </Text>
      <ChevronRight size={16} color={colors.muted} />
    </Pressable>
  );
}

/** A plain 0-100 slider; no slider package, so no native rebuild is needed. */
function LevelSlider({
  value,
  onChange,
  onDone,
}: {
  value: number;
  onChange: (v: number) => void;
  onDone: (v: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const last = useRef(value); // the value under the finger, for saving on release

  // locationX is measured on whatever is under the finger, so track pageX from the touch-down point.
  const left = useRef(0);
  const pick = (pageX: number) => {
    if (!width) return;
    last.current = Math.round(Math.min(100, Math.max(0, ((pageX - left.current) / width) * 100)));
    onChange(last.current);
  };
  return (
    <View
      style={styles.sliderTouch}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        left.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
        pick(e.nativeEvent.pageX);
      }}
      onResponderMove={(e) => pick(e.nativeEvent.pageX)}
      onResponderRelease={() => onDone(last.current)}
      onResponderTerminate={() => onDone(last.current)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Moisture level"
      accessibilityValue={{ min: 0, max: 100, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        onDone(
          Math.min(100, Math.max(0, value + (e.nativeEvent.actionName === 'increment' ? 5 : -5))),
        )
      }
    >
      <View style={styles.sliderTrack} pointerEvents="none" />
      <View style={[styles.sliderFill, { width: `${value}%` }]} pointerEvents="none" />
      <View style={[styles.sliderThumb, { left: `${value}%` }]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.semibold, fontSize: 24, color: colors.green },
  title: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 38, color: colors.white },
  sub: { fontFamily: fonts.regular, fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  section: {
    marginTop: 24,
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  ok: {
    marginTop: 6,
    marginLeft: 26,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.green,
  },
  saveName: { marginTop: 12 },
  card: { marginTop: 12, borderRadius: 24, backgroundColor: colors.bg, overflow: 'hidden' },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#DADAD4' },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  infoLabel: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },
  infoValue: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  navLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 16, color: colors.text },
  hint: { marginTop: 2, fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  levelRow: {
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#DADAD4',
  },
  levelHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  levelValue: {
    minWidth: 52,
    textAlign: 'right',
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.green,
  },
  sliderTouch: { height: 36, justifyContent: 'center' },
  sliderTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surface },
  sliderFill: {
    position: 'absolute',
    left: 0,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  sliderThumb: {
    position: 'absolute',
    width: 26,
    height: 26,
    marginLeft: -13,
    borderRadius: 13,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.green,
  },
  navValue: { maxWidth: '45%', fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 18 },
  syncText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  syncError: { color: colors.danger },
  syncBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors.green,
    justifyContent: 'center',
  },
  syncBtnText: { fontFamily: fonts.medium, fontSize: 14, color: colors.white },
  signOut: {
    marginTop: 26,
    height: 58,
    borderRadius: 29,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  signOutText: { fontFamily: fonts.medium, fontSize: 17, color: colors.danger },
  version: {
    marginTop: 18,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
