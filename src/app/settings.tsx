import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSafeNest } from '@/context/SafeNestContext';
import { RetentionDays } from '@/types/safenest';

const RETENTION_OPTIONS: { value: RetentionDays; label: string }[] = [
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: 90, label: '90d' },
  { value: 365, label: '1y' },
  { value: 0, label: 'All' },
];

export default function SettingsScreen() {
  const {
    items,
    history,
    palette,
    settings,
    updateSettings,
    clearAllHistory,
    resetToDefaults,
    exportSummaryText,
  } = useSafeNest();

  const savedPhotoCount = React.useMemo(() => {
    const uris = new Set<string>();
    for (const item of items) {
      if (item.lastPhotoUri) uris.add(item.lastPhotoUri);
    }
    for (const entry of history) {
      if (entry.photoUri) uris.add(entry.photoUri);
    }
    return uris.size;
  }, [items, history]);

  const handleClearHistory = () => {
    if (history.length === 0) {
      Alert.alert('History is already empty', 'There are no saved logs to delete.');
      return;
    }
    Alert.alert(
      'Clear all history?',
      `This will permanently remove all ${history.length} saved check logs from this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Everything', style: 'destructive', onPress: clearAllHistory },
      ]
    );
  };

  const handleRestoreDefaults = () => {
    Alert.alert(
      'Restore default household checks?',
      'This replaces your current checklist with the 6 default household safety items. Your history logs will stay intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Restore', onPress: resetToDefaults },
      ]
    );
  };

  const handleExport = async () => {
    try {
      const message = exportSummaryText();
      await Share.share({
        title: 'SafeNest Safety Log',
        message,
      });
    } catch {
      Alert.alert('Export unavailable', 'Could not open the share sheet on this device.');
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: palette.ink }]}>Settings</Text>

        {/* Local Storage Summary Card */}
        <View style={[styles.storageCard, { backgroundColor: palette.heroBg }]}>
          <View style={styles.storageTop}>
            <View style={[styles.storageIcon, { backgroundColor: palette.heroSurface }]}>
              <Ionicons name="phone-portrait-outline" size={22} color="#2DD4BF" />
            </View>
            <View style={styles.storageTextCol}>
              <Text style={[styles.storageTitle, { color: palette.heroInk }]}>
                On-Device Private Storage
              </Text>
              <Text style={[styles.storageSub, { color: palette.heroMuted }]}>
                Works 100% offline. No account or cloud required.
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: palette.heroSurface }]}>
              <Text style={[styles.statNum, { color: palette.heroInk }]}>{items.length}</Text>
              <Text style={[styles.statLabel, { color: palette.heroMuted }]}>Checks</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: palette.heroSurface }]}>
              <Text style={[styles.statNum, { color: palette.heroInk }]}>{history.length}</Text>
              <Text style={[styles.statLabel, { color: palette.heroMuted }]}>Logs</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: palette.heroSurface }]}>
              <Text style={[styles.statNum, { color: palette.heroInk }]}>{savedPhotoCount}</Text>
              <Text style={[styles.statLabel, { color: palette.heroMuted }]}>Photos</Text>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: palette.inkMuted }]}>APPEARANCE</Text>
          <View
            style={[
              styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <View style={styles.themeRow}>
              <Pressable
                onPress={() => updateSettings({ themeMode: 'light' })}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      settings.themeMode === 'light' ? palette.primarySoft : palette.bg,
                    borderColor:
                      settings.themeMode === 'light' ? palette.primary : palette.border,
                  },
                ]}>
                <Ionicons
                  name="sunny-outline"
                  size={18}
                  color={settings.themeMode === 'light' ? palette.primary : palette.inkMuted}
                />
                <Text style={[styles.themeLabel, { color: palette.ink }]}>Warm Daylight</Text>
              </Pressable>

              <Pressable
                onPress={() => updateSettings({ themeMode: 'dark' })}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      settings.themeMode === 'dark' ? palette.primarySoft : palette.bg,
                    borderColor:
                      settings.themeMode === 'dark' ? palette.primary : palette.border,
                  },
                ]}>
                <Ionicons
                  name="moon-outline"
                  size={18}
                  color={settings.themeMode === 'dark' ? palette.primary : palette.inkMuted}
                />
                <Text style={[styles.themeLabel, { color: palette.ink }]}>Midnight Watch</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Safety Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: palette.inkMuted }]}>SAFETY CONTROLS</Text>
          <View
            style={[
              styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>
                  Double-confirm critical items
                </Text>
                <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                  Ask before marking Gas, Locks, or Iron as safe
                </Text>
              </View>
              <Switch
                value={settings.confirmCritical}
                onValueChange={(val) => updateSettings({ confirmCritical: val })}
                trackColor={{ false: palette.surfaceMuted, true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: palette.border }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>Haptic feedback</Text>
                <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                  Gentle vibration when locking a check
                </Text>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={(val) => updateSettings({ hapticsEnabled: val })}
                trackColor={{ false: palette.surfaceMuted, true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* History Retention */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: palette.inkMuted }]}>KEEP HISTORY FOR</Text>
          <View
            style={[
              styles.segmentWrap,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            {RETENTION_OPTIONS.map((opt) => {
              const active = settings.retentionDays === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => updateSettings({ retentionDays: opt.value })}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? palette.primary : 'transparent',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? palette.primaryInk : palette.inkMuted },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: palette.inkMuted }]}>DATA & BACKUP</Text>
          <View
            style={[
              styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Pressable onPress={handleExport} style={styles.actionRow}>
              <View style={[styles.rowIcon, { backgroundColor: palette.primarySoft }]}>
                <Ionicons name="share-outline" size={18} color={palette.primary} />
              </View>
              <View style={styles.switchInfo}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>
                  Share or export safety log
                </Text>
                <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                  Send your checklist & recent history to yourself or family
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.inkSubtle} />
            </Pressable>

            <View style={[styles.divider, { backgroundColor: palette.border }]} />

            <Pressable onPress={handleRestoreDefaults} style={styles.actionRow}>
              <View style={[styles.rowIcon, { backgroundColor: palette.surfaceMuted }]}>
                <Ionicons name="refresh-outline" size={18} color={palette.inkMuted} />
              </View>
              <View style={styles.switchInfo}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>
                  Restore default household checks
                </Text>
                <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                  Reset checklist to Door, Gas, Windows, Iron, Taps & Car
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.inkSubtle} />
            </Pressable>

            <View style={[styles.divider, { backgroundColor: palette.border }]} />

            <Pressable onPress={handleClearHistory} style={styles.actionRow}>
              <View style={[styles.rowIcon, { backgroundColor: palette.dangerSoft }]}>
                <Ionicons name="trash-outline" size={18} color={palette.danger} />
              </View>
              <View style={styles.switchInfo}>
                <Text style={[styles.rowTitle, { color: palette.danger }]}>Clear all history</Text>
                <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                  Permanently remove all saved check logs
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    gap: 20,
    paddingBottom: 36,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  storageCard: {
    borderRadius: 22,
    padding: 18,
    gap: 14,
  },
  storageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  storageIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageTextCol: {
    flex: 1,
    gap: 2,
  },
  storageTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  storageSub: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  section: {
    gap: 9,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    paddingHorizontal: 2,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1.5,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: 1,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 5,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 2,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
