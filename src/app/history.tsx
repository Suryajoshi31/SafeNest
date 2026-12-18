import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PhotoProofModal, PhotoProofPreview } from '@/components/safenest/PhotoProofModal';
import { getRoomMeta } from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { HistoryEntry } from '@/types/safenest';
import {
  formatDayHeading,
  formatRelativeTime,
  formatTime,
  getDayKey,
  getLast7DaysSummary,
} from '@/utils/date';

export default function HistoryScreen() {
  const { history, palette, settings, deleteHistoryEntry, deleteHistoryForDay } = useSafeNest();

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedItemTitle, setSelectedItemTitle] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [photoPreview, setPhotoPreview] = useState<PhotoProofPreview | null>(null);

  const last7Days = useMemo(() => getLast7DaysSummary(history), [history]);

  const uniqueItemTitles = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const h of history) {
      if (!seen.has(h.itemTitle)) {
        seen.add(h.itemTitle);
        list.push(h.itemTitle);
      }
    }
    return list;
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((entry) => {
      if (selectedDay && getDayKey(entry.timestamp) !== selectedDay) return false;
      if (selectedItemTitle !== 'all' && entry.itemTitle !== selectedItemTitle) return false;
      if (q) {
        const matchTitle = entry.itemTitle.toLowerCase().includes(q);
        const matchNote = (entry.note ?? '').toLowerCase().includes(q);
        const matchRoom = getRoomMeta(entry.room).label.toLowerCase().includes(q);
        if (!matchTitle && !matchNote && !matchRoom) return false;
      }
      return true;
    });
  }, [history, selectedDay, selectedItemTitle, searchQuery]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, HistoryEntry[]>();
    for (const entry of filteredHistory) {
      const key = getDayKey(entry.timestamp);
      const bucket = map.get(key);
      if (bucket) {
        bucket.push(entry);
      } else {
        map.set(key, [entry]);
      }
    }
    return Array.from(map.entries());
  }, [filteredHistory]);

  const confirmDeleteEntry = (entry: HistoryEntry) => {
    Alert.alert(
      'Delete history entry?',
      `Remove "${entry.itemTitle}" logged at ${formatTime(entry.timestamp)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteHistoryEntry(entry.id),
        },
      ]
    );
  };

  const confirmDeleteDay = (dayKey: string, count: number) => {
    Alert.alert(
      `Clear ${formatDayHeading(dayKey)}?`,
      `Delete all ${count} logged check${count === 1 ? '' : 's'} from ${formatDayHeading(dayKey)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Day',
          style: 'destructive',
          onPress: () => deleteHistoryForDay(dayKey),
        },
      ]
    );
  };

  const retentionLabel =
    settings.retentionDays === 0
      ? 'Kept forever'
      : settings.retentionDays === 365
        ? 'Kept for 1 year'
        : `Kept for ${settings.retentionDays} days`;

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: palette.ink }]}>History</Text>
            <Text style={[styles.subtitle, { color: palette.inkMuted }]}>
              {history.length} total log{history.length === 1 ? '' : 's'} · {retentionLabel}
            </Text>
          </View>
          {selectedDay && (
            <Pressable
              onPress={() => setSelectedDay(null)}
              style={[styles.resetDayBtn, { backgroundColor: palette.primarySoft }]}>
              <Text style={[styles.resetDayText, { color: palette.primary }]}>Show All Days</Text>
            </Pressable>
          )}
        </View>

        {/* 7-Day Activity Strip */}
        <View
          style={[
            styles.calendarCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.calendarHeader}>
            <Text style={[styles.sectionLabel, { color: palette.inkMuted }]}>LAST 7 DAYS</Text>
            <Text style={[styles.calendarHint, { color: palette.inkSubtle }]}>
              Tap a day to filter
            </Text>
          </View>
          <View style={styles.daysRow}>
            {last7Days.map((day) => {
              const isSelected = selectedDay === day.dayKey;
              const hasLogs = day.count > 0;
              return (
                <Pressable
                  key={day.dayKey}
                  onPress={() =>
                    setSelectedDay((prev) => (prev === day.dayKey ? null : day.dayKey))
                  }
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: isSelected
                        ? palette.primary
                        : day.isToday
                          ? palette.primarySoft
                          : palette.bg,
                      borderColor: isSelected
                        ? palette.primary
                        : day.isToday
                          ? palette.primary
                          : palette.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.dayWeekday,
                      {
                        color: isSelected
                          ? palette.primaryInk
                          : day.isToday
                            ? palette.primary
                            : palette.inkSubtle,
                      },
                    ]}>
                    {day.shortWeekday}
                  </Text>
                  <Text
                    style={[
                      styles.dayNum,
                      {
                        color: isSelected ? palette.primaryInk : palette.ink,
                      },
                    ]}>
                    {day.dayNum}
                  </Text>
                  <View
                    style={[
                      styles.dayCountPill,
                      {
                        backgroundColor: isSelected
                          ? 'rgba(255,255,255,0.25)'
                          : hasLogs
                            ? palette.safeSoft
                            : 'transparent',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.dayCountText,
                        {
                          color: isSelected
                            ? palette.primaryInk
                            : hasLogs
                              ? palette.safe
                              : palette.inkSubtle,
                        },
                      ]}>
                      {hasLogs ? day.count : '·'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Search Input */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Ionicons name="search-outline" size={18} color={palette.inkSubtle} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search checks, rooms, or notes..."
            placeholderTextColor={palette.inkSubtle}
            style={[styles.searchInput, { color: palette.ink }]}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={palette.inkSubtle} />
            </Pressable>
          )}
        </View>

        {/* Item Filter Pills */}
        {uniqueItemTitles.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            <Pressable
              onPress={() => setSelectedItemTitle('all')}
              style={[
                styles.filterPill,
                {
                  backgroundColor: selectedItemTitle === 'all' ? palette.ink : palette.surface,
                  borderColor: selectedItemTitle === 'all' ? palette.ink : palette.border,
                },
              ]}>
              <Text
                style={[
                  styles.filterPillText,
                  { color: selectedItemTitle === 'all' ? palette.bg : palette.inkMuted },
                ]}>
                All Items
              </Text>
            </Pressable>

            {uniqueItemTitles.map((title) => {
              const active = selectedItemTitle === title;
              return (
                <Pressable
                  key={title}
                  onPress={() => setSelectedItemTitle(title)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? palette.ink : palette.surface,
                      borderColor: active ? palette.ink : palette.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.filterPillText,
                      { color: active ? palette.bg : palette.inkMuted },
                    ]}>
                    {title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Grouped Entries */}
        {groupedByDay.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Ionicons name="time-outline" size={40} color={palette.inkSubtle} />
            <Text style={[styles.emptyTitle, { color: palette.ink }]}>
              {history.length === 0 ? 'No checks logged yet' : 'No matching history'}
            </Text>
            <Text style={[styles.emptySub, { color: palette.inkMuted }]}>
              {history.length === 0
                ? 'Whenever you verify a door, gas stove, or household item, the exact time and note will be saved here for peace of mind.'
                : 'Try clearing your search or day filter to view other days.'}
            </Text>
          </View>
        ) : (
          groupedByDay.map(([dayKey, entries]) => (
            <View key={dayKey} style={styles.dayGroup}>
              <View style={styles.dayGroupHeader}>
                <View style={styles.dayGroupLeft}>
                  <Text style={[styles.dayHeading, { color: palette.ink }]}>
                    {formatDayHeading(dayKey)}
                  </Text>
                  <View style={[styles.countBadge, { backgroundColor: palette.surfaceMuted }]}>
                    <Text style={[styles.countBadgeText, { color: palette.inkMuted }]}>
                      {entries.length}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => confirmDeleteDay(dayKey, entries.length)}
                  hitSlop={8}
                  style={styles.clearDayBtn}>
                  <Ionicons name="trash-outline" size={14} color={palette.danger} />
                  <Text style={[styles.clearDayText, { color: palette.danger }]}>Clear day</Text>
                </Pressable>
              </View>

              <View style={styles.entriesCol}>
                {entries.map((entry) => {
                  const room = getRoomMeta(entry.room);
                  return (
                    <Pressable
                      key={entry.id}
                      onLongPress={() => confirmDeleteEntry(entry)}
                      style={[
                        styles.entryCard,
                        { backgroundColor: palette.surface, borderColor: palette.border },
                      ]}>
                      <View style={[styles.entryIcon, { backgroundColor: `${entry.color}1C` }]}>
                        <Ionicons
                          name={entry.icon as keyof typeof Ionicons.glyphMap}
                          size={20}
                          color={entry.color}
                        />
                      </View>

                      <View style={styles.entryBody}>
                        <Text style={[styles.entryTitle, { color: palette.ink }]}>
                          {entry.itemTitle}
                        </Text>
                        <View style={styles.entryMetaRow}>
                          <Text style={[styles.entryMeta, { color: palette.inkMuted }]}>
                            {room.label}
                          </Text>
                          {entry.mode === 'walkthrough' && (
                            <View
                              style={[
                                styles.modeTag,
                                { backgroundColor: palette.primarySoft },
                              ]}>
                              <Text style={[styles.modeTagText, { color: palette.primary }]}>
                                Walkthrough
                              </Text>
                            </View>
                          )}
                          {entry.photoUri && (
                            <View
                              style={[
                                styles.modeTag,
                                { backgroundColor: palette.safeSoft },
                              ]}>
                              <Text style={[styles.modeTagText, { color: palette.safe }]}>
                                Photo
                              </Text>
                            </View>
                          )}
                        </View>
                        {entry.note ? (
                          <Text
                            numberOfLines={2}
                            style={[styles.entryNote, { color: palette.inkMuted }]}>
                            “{entry.note}”
                          </Text>
                        ) : null}
                        {entry.photoUri ? (
                          <Pressable
                            onPress={() =>
                              setPhotoPreview({
                                uri: entry.photoUri!,
                                title: entry.itemTitle,
                                room: entry.room,
                                timestamp: entry.timestamp,
                                note: entry.note,
                              })
                            }
                            style={[
                              styles.historyPhotoRow,
                              { backgroundColor: palette.bg, borderColor: palette.border },
                            ]}>
                            <Image
                              source={{ uri: entry.photoUri }}
                              style={styles.historyPhotoThumb}
                              contentFit="cover"
                            />
                            <Text style={[styles.historyPhotoLabel, { color: palette.primary }]}>
                              Tap to view proof photo
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>

                      <View style={styles.entryRight}>
                        <Text style={[styles.entryTime, { color: palette.ink }]}>
                          {formatTime(entry.timestamp)}
                        </Text>
                        <Text style={[styles.entryRel, { color: palette.inkSubtle }]}>
                          {formatRelativeTime(entry.timestamp)}
                        </Text>
                        <Pressable
                          onPress={() => confirmDeleteEntry(entry)}
                          hitSlop={8}
                          style={[styles.deleteEntryBtn, { backgroundColor: palette.dangerSoft }]}>
                          <Ionicons name="trash-outline" size={13} color={palette.danger} />
                        </Pressable>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <PhotoProofModal preview={photoPreview} onClose={() => setPhotoPreview(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    gap: 16,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  resetDayBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  resetDayText: {
    fontSize: 12,
    fontWeight: '700',
  },
  calendarCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  calendarHint: {
    fontSize: 11,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  dayWeekday: {
    fontSize: 11,
    fontWeight: '700',
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '800',
  },
  dayCountPill: {
    minWidth: 20,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 999,
    alignItems: 'center',
  },
  dayCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  filterRow: {
    gap: 8,
    paddingRight: 16,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  dayGroup: {
    gap: 10,
  },
  dayGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  dayGroupLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayHeading: {
    fontSize: 16,
    fontWeight: '800',
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  clearDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clearDayText: {
    fontSize: 12,
    fontWeight: '600',
  },
  entriesCol: {
    gap: 10,
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
  },
  entryIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryBody: {
    flex: 1,
    gap: 3,
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  entryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  entryMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  modeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  modeTagText: {
    fontSize: 10,
    fontWeight: '700',
  },
  entryNote: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  entryRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  entryTime: {
    fontSize: 14,
    fontWeight: '800',
  },
  entryRel: {
    fontSize: 11,
  },
  deleteEntryBtn: {
    marginTop: 4,
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyPhotoRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 5,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  historyPhotoThumb: {
    width: 30,
    height: 30,
    borderRadius: 7,
  },
  historyPhotoLabel: {
    fontSize: 11,
    fontWeight: '700',
    paddingRight: 6,
  },
});
