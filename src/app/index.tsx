import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddEditItemModal } from '@/components/safenest/AddEditItemModal';
import { CheckCard } from '@/components/safenest/CheckCard';
import { DepartureWalkthroughModal } from '@/components/safenest/DepartureWalkthroughModal';
import { NoteModal } from '@/components/safenest/NoteModal';
import { PhotoProofModal, PhotoProofPreview } from '@/components/safenest/PhotoProofModal';
import { ROOMS } from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { CheckItem, RoomZone } from '@/types/safenest';
import { computeSafeStreak, formatHeaderDate } from '@/utils/date';
import { confirmAction } from '@/utils/confirm';
import { captureProofPhoto } from '@/utils/photo-storage';

export default function HomeScreen() {
  const {
    items,
    history,
    palette,
    settings,
    attachPhotoProof,
    removeItemPhoto,
    startFreshOuting,
    updateSettings,
  } = useSafeNest();

  const [selectedRoom, setSelectedRoom] = useState<'all' | RoomZone>('all');
  const [now, setNow] = useState(Date.now());
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CheckItem | null>(null);
  const [noteItem, setNoteItem] = useState<CheckItem | null>(null);
  const [photoPreview, setPhotoPreview] = useState<PhotoProofPreview | null>(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  // Keep relative timestamps fresh every 30s
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const totalCount = items.length;
  const checkedCount = useMemo(() => items.filter((i) => i.isChecked).length, [items]);
  const uncheckedCriticalCount = useMemo(
    () => items.filter((i) => !i.isChecked && i.priority === 'critical').length,
    [items]
  );
  const progressPct = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);
  const allSecured = totalCount > 0 && checkedCount === totalCount;
  const streak = useMemo(() => computeSafeStreak(history), [history]);

  const availableRooms = useMemo(() => {
    const used = new Set(items.map((i) => i.room));
    return ROOMS.filter((r) => used.has(r.id));
  }, [items]);

  const filteredItems = useMemo(() => {
    return selectedRoom === 'all' ? items : items.filter((i) => i.room === selectedRoom);
  }, [items, selectedRoom]);

  const handleFreshOuting = () => {
    if (checkedCount === 0) {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
          window.alert('Nothing to reset yet — tick one or more items first.');
        }
      } else {
        Alert.alert(
          'Already fresh',
          'All checks are already unchecked. Tick items as you verify them, then tap Reset All before your next trip.'
        );
      }
      return;
    }
    confirmAction(
      'Start a fresh outing?',
      'This unchecks all items so you can verify them again before leaving next time. All past checks and photos stay safely saved in History.',
      'Reset All',
      startFreshOuting
    );
  };

  const openAdd = () => {
    setEditingItem(null);
    setAddModalOpen(true);
  };

  const openEdit = (item: CheckItem) => {
    setEditingItem(item);
    setAddModalOpen(true);
  };

  const handleCapturePhoto = async (item: CheckItem) => {
    const uri = await captureProofPhoto();
    if (uri) {
      attachPhotoProof(item.id, uri, undefined, 'manual');
    }
  };

  const handleViewPhoto = (item: CheckItem) => {
    if (!item.lastPhotoUri) return;
    setPhotoPreview({
      uri: item.lastPhotoUri,
      title: item.title,
      room: item.room,
      timestamp: item.lastCheckedAt ?? Date.now(),
      note: item.lastNote,
      itemId: item.id,
    });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View>
            <Text style={[styles.dateText, { color: palette.inkMuted }]}>
              {formatHeaderDate().toUpperCase()}
            </Text>
            <View style={styles.brandRow}>
              <View style={[styles.logoDot, { backgroundColor: palette.primary }]}>
                <Ionicons name="shield-checkmark" size={16} color={palette.primaryInk} />
              </View>
              <Text style={[styles.appTitle, { color: palette.ink }]}>SafeNest</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() =>
                updateSettings({
                  themeMode: settings.themeMode === 'light' ? 'dark' : 'light',
                })
              }
              style={[
                styles.iconBtn,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <Ionicons
                name={settings.themeMode === 'light' ? 'moon-outline' : 'sunny-outline'}
                size={19}
                color={palette.ink}
              />
            </Pressable>

            <Pressable
              onPress={openAdd}
              style={[styles.addBtn, { backgroundColor: palette.primary }]}>
              <Ionicons name="add" size={19} color={palette.primaryInk} />
              <Text style={[styles.addBtnText, { color: palette.primaryInk }]}>Add</Text>
            </Pressable>
          </View>
        </View>

        {/* Sanctuary Status Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: palette.heroBg }]}>
          <View style={styles.heroTop}>
            <View style={styles.heroStatusCol}>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: allSecured
                      ? `${palette.safe}2E`
                      : uncheckedCriticalCount > 0
                        ? `${palette.warn}33`
                        : palette.heroSurface,
                  },
                ]}>
                <Ionicons
                  name={
                    allSecured
                      ? 'checkmark-circle'
                      : uncheckedCriticalCount > 0
                        ? 'alert-circle'
                        : 'shield-outline'
                  }
                  size={14}
                  color={
                    allSecured
                      ? palette.safe
                      : uncheckedCriticalCount > 0
                        ? '#FBBF24'
                        : palette.heroMuted
                  }
                />
                <Text
                  style={[
                    styles.statusBadgeText,
                    {
                      color: allSecured
                        ? '#6EE7B7'
                        : uncheckedCriticalCount > 0
                          ? '#FDE68A'
                          : palette.heroMuted,
                    },
                  ]}>
                  {allSecured
                    ? 'Home Secured'
                    : uncheckedCriticalCount > 0
                      ? `${uncheckedCriticalCount} Critical Left`
                      : 'In Progress'}
                </Text>
              </View>

              <Text style={[styles.heroHeadline, { color: palette.heroInk }]}>
                {allSecured
                  ? 'All clear. Enjoy your day!'
                  : `${checkedCount} of ${totalCount} checks secured`}
              </Text>
            </View>

            <View style={[styles.pctBubble, { backgroundColor: palette.heroSurface }]}>
              <Text style={[styles.pctText, { color: allSecured ? '#6EE7B7' : palette.heroInk }]}>
                {progressPct}%
              </Text>
              {streak > 0 && (
                <Text style={[styles.streakMini, { color: palette.heroMuted }]}>
                  {streak}d streak
                </Text>
              )}
            </View>
          </View>

          {/* Progress Bar */}
          <View style={[styles.progressTrack, { backgroundColor: palette.heroSurface }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPct}%`,
                  backgroundColor: allSecured ? '#34D399' : '#2DD4BF',
                },
              ]}
            />
          </View>

          {/* Action Row inside Hero */}
          <View style={styles.heroActions}>
            <Pressable
              onPress={() => setWalkthroughOpen(true)}
              style={[styles.heroPrimaryBtn, { backgroundColor: '#2DD4BF' }]}>
              <Ionicons name="walk-outline" size={17} color="#091A17" />
              <Text style={styles.heroPrimaryBtnText}>
                {allSecured ? 'Review Walkthrough' : 'Leaving Home Mode'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleFreshOuting}
              style={[
                styles.heroSecondaryBtn,
                {
                  backgroundColor: palette.heroSurface,
                  opacity: checkedCount === 0 ? 0.55 : 1,
                },
              ]}>
              <Ionicons name="refresh-outline" size={16} color={palette.heroInk} />
              <Text style={[styles.heroSecondaryBtnText, { color: palette.heroInk }]}>
                Reset All
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Room Filter Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roomFilterRow}>
          <Pressable
            onPress={() => setSelectedRoom('all')}
            style={[
              styles.roomPill,
              {
                backgroundColor: selectedRoom === 'all' ? palette.ink : palette.surface,
                borderColor: selectedRoom === 'all' ? palette.ink : palette.border,
              },
            ]}>
            <Text
              style={[
                styles.roomPillText,
                { color: selectedRoom === 'all' ? palette.bg : palette.inkMuted },
              ]}>
              All ({totalCount})
            </Text>
          </Pressable>

          {availableRooms.map((r) => {
            const count = items.filter((i) => i.room === r.id).length;
            const active = selectedRoom === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => setSelectedRoom(r.id)}
                style={[
                  styles.roomPill,
                  {
                    backgroundColor: active ? palette.ink : palette.surface,
                    borderColor: active ? palette.ink : palette.border,
                  },
                ]}>
                <Ionicons
                  name={r.icon as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={active ? palette.bg : palette.inkMuted}
                />
                <Text
                  style={[
                    styles.roomPillText,
                    { color: active ? palette.bg : palette.inkMuted },
                  ]}>
                  {r.label} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Checklist Section */}
        <View style={styles.listSection}>
          {filteredItems.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <Ionicons name="shield-outline" size={38} color={palette.inkSubtle} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>No checks here yet</Text>
              <Text style={[styles.emptySub, { color: palette.inkMuted }]}>
                Add your front door, gas stove, windows, or anything else you like to verify before leaving.
              </Text>
              <Pressable
                onPress={openAdd}
                style={[styles.emptyBtn, { backgroundColor: palette.primary }]}>
                <Text style={[styles.emptyBtnText, { color: palette.primaryInk }]}>
                  Add First Check
                </Text>
              </Pressable>
            </View>
          ) : (
            filteredItems.map((item) => (
              <CheckCard
                key={item.id}
                item={item}
                now={now}
                onEdit={openEdit}
                onOpenNote={(it) => setNoteItem(it)}
                onCapturePhoto={handleCapturePhoto}
                onViewPhoto={handleViewPhoto}
              />
            ))
          )}
        </View>

        <Text style={[styles.footerTip, { color: palette.inkSubtle }]}>
          Tip: Tap a card to lock it in · Hold a card to edit · Add a note for extra peace of mind
        </Text>
      </ScrollView>

      {/* Modals */}
      <AddEditItemModal
        visible={addModalOpen}
        editingItem={editingItem}
        onClose={() => setAddModalOpen(false)}
      />
      <NoteModal item={noteItem} onClose={() => setNoteItem(null)} />
      <PhotoProofModal
        preview={photoPreview}
        onClose={() => setPhotoPreview(null)}
        onRetake={
          photoPreview?.itemId
            ? async () => {
                const targetItem = items.find((i) => i.id === photoPreview.itemId);
                if (!targetItem) return;
                const uri = await captureProofPhoto();
                if (uri) {
                  attachPhotoProof(targetItem.id, uri, undefined, 'manual');
                  setPhotoPreview({
                    ...photoPreview,
                    uri,
                    timestamp: Date.now(),
                  });
                }
              }
            : undefined
        }
        onRemove={
          photoPreview?.itemId
            ? () => {
                removeItemPhoto(photoPreview.itemId!);
                setPhotoPreview(null);
              }
            : undefined
        }
      />
      <DepartureWalkthroughModal
        visible={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    gap: 18,
    paddingBottom: 36,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoDot: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 13,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  heroCard: {
    borderRadius: 24,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroStatusCol: {
    flex: 1,
    gap: 7,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroHeadline: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  pctBubble: {
    minWidth: 66,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctText: {
    fontSize: 20,
    fontWeight: '800',
  },
  streakMini: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  heroPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
  },
  heroPrimaryBtnText: {
    color: '#091A17',
    fontSize: 13,
    fontWeight: '800',
  },
  heroSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
  },
  heroSecondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  roomFilterRow: {
    gap: 8,
    paddingRight: 16,
  },
  roomPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  roomPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listSection: {
    gap: 12,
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
  emptyBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 13,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footerTip: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
