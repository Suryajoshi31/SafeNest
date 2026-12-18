import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { getRoomMeta } from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { CheckItem } from '@/types/safenest';
import { formatRelativeTime, formatTime } from '@/utils/date';

interface CheckCardProps {
  item: CheckItem;
  now: number;
  onEdit: (item: CheckItem) => void;
  onOpenNote: (item: CheckItem) => void;
  onCapturePhoto: (item: CheckItem) => void;
  onViewPhoto: (item: CheckItem) => void;
}

export function CheckCard({
  item,
  now,
  onEdit,
  onOpenNote,
  onCapturePhoto,
  onViewPhoto,
}: CheckCardProps) {
  const { palette, settings, toggleCheck } = useSafeNest();
  const room = getRoomMeta(item.room);
  const isCriticalUnchecked = item.priority === 'critical' && !item.isChecked;

  const handleToggle = () => {
    if (!item.isChecked && item.priority === 'critical' && settings.confirmCritical) {
      Alert.alert(
        `Verify "${item.title}"?`,
        item.promptHint
          ? `Quick check: ${item.promptHint}`
          : 'Confirm you have physically checked this critical item.',
        [
          { text: 'Not yet', style: 'cancel' },
          {
            text: 'Yes, Secured',
            onPress: () => toggleCheck(item.id),
          },
        ]
      );
      return;
    }
    toggleCheck(item.id);
  };

  return (
    <Pressable
      onPress={handleToggle}
      onLongPress={() => onEdit(item)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: item.isChecked ? palette.safeSoft : palette.surface,
          borderColor: item.isChecked
            ? palette.safeBorder
            : isCriticalUnchecked
              ? palette.warnBorder
              : palette.border,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}>
      {/* Left accent stripe */}
      <View
        style={[
          styles.accentStripe,
          {
            backgroundColor: item.isChecked
              ? palette.safe
              : isCriticalUnchecked
                ? palette.warn
                : item.color,
          },
        ]}
      />

      <View style={styles.inner}>
        {/* Top Row: Icon, Title + Meta, Lock Toggle Pill */}
        <View style={styles.topRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: item.isChecked ? `${palette.safe}20` : `${item.color}18`,
              },
            ]}>
            <Ionicons
              name={item.icon as keyof typeof Ionicons.glyphMap}
              size={22}
              color={item.isChecked ? palette.safe : item.color}
            />
          </View>

          <View style={styles.content}>
            <View style={styles.titleRow}>
              <Text
                numberOfLines={2}
                style={[
                  styles.title,
                  {
                    color: palette.ink,
                  },
                ]}>
                {item.title}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <View
                style={[
                  styles.metaPill,
                  {
                    backgroundColor: item.isChecked
                      ? `${palette.safe}18`
                      : palette.surfaceMuted,
                  },
                ]}>
                <Ionicons
                  name={room.icon as keyof typeof Ionicons.glyphMap}
                  size={11}
                  color={item.isChecked ? palette.safe : palette.inkMuted}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: item.isChecked ? palette.safe : palette.inkMuted },
                  ]}>
                  {room.label}
                </Text>
              </View>

              {isCriticalUnchecked && (
                <View style={[styles.metaPill, { backgroundColor: palette.warnSoft }]}>
                  <Ionicons name="alert-circle" size={11} color={palette.warn} />
                  <Text style={[styles.metaText, { color: palette.warn }]}>Critical</Text>
                </View>
              )}
            </View>
          </View>

          {/* Right Status Toggle Button */}
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: item.isChecked ? palette.safe : palette.surfaceMuted,
                borderColor: item.isChecked ? palette.safe : palette.borderStrong,
              },
            ]}>
            <Ionicons
              name={item.isChecked ? 'shield-checkmark' : 'ellipse-outline'}
              size={18}
              color={item.isChecked ? '#FFFFFF' : palette.inkMuted}
            />
            <Text
              style={[
                styles.statusPillText,
                { color: item.isChecked ? '#FFFFFF' : palette.inkMuted },
              ]}>
              {item.isChecked ? 'Safe' : 'Tap'}
            </Text>
          </View>
        </View>

        {/* Bottom Row: Timestamp / Prompt Hint + Quick Actions */}
        <View style={[styles.footerRow, { borderTopColor: item.isChecked ? `${palette.safe}22` : palette.border }]}>
          <View style={styles.statusInfo}>
            {item.isChecked && item.lastCheckedAt ? (
              <View style={styles.timestampRow}>
                <Ionicons name="time-outline" size={13} color={palette.safe} />
                <Text style={[styles.timestampText, { color: palette.safe }]}>
                  Checked at {formatTime(item.lastCheckedAt)} · {formatRelativeTime(item.lastCheckedAt, now)}
                </Text>
              </View>
            ) : (
              <Text numberOfLines={1} style={[styles.hintText, { color: palette.inkSubtle }]}>
                {item.promptHint || 'Tap anywhere on card to mark as secured'}
              </Text>
            )}
          </View>

          <View style={styles.actionIcons}>
            <Pressable
              hitSlop={8}
              onPress={() => onCapturePhoto(item)}
              style={[
                styles.miniBtn,
                {
                  backgroundColor: item.isChecked
                    ? `${palette.safe}18`
                    : palette.primarySoft,
                },
              ]}>
              <Ionicons
                name={item.lastPhotoUri ? 'camera' : 'camera-outline'}
                size={14}
                color={item.isChecked ? palette.safe : palette.primary}
              />
            </Pressable>
            {item.isChecked && (
              <Pressable
                hitSlop={8}
                onPress={() => onOpenNote(item)}
                style={[styles.miniBtn, { backgroundColor: `${palette.safe}18` }]}>
                <Ionicons
                  name={item.lastNote ? 'chatbubble-ellipses' : 'chatbubble-outline'}
                  size={14}
                  color={palette.safe}
                />
              </Pressable>
            )}
            <Pressable
              hitSlop={8}
              onPress={() => onEdit(item)}
              style={[styles.miniBtn, { backgroundColor: palette.surfaceMuted }]}>
              <Ionicons name="create-outline" size={14} color={palette.inkMuted} />
            </Pressable>
          </View>
        </View>

        {/* Photo Proof Thumbnail Strip if present */}
        {item.isChecked && item.lastPhotoUri ? (
          <Pressable
            onPress={() => onViewPhoto(item)}
            style={[styles.photoBanner, { backgroundColor: `${palette.safe}14` }]}>
            <Image
              source={{ uri: item.lastPhotoUri }}
              style={styles.photoThumb}
              contentFit="cover"
            />
            <View style={styles.photoMetaCol}>
              <Text style={[styles.photoBannerTitle, { color: palette.safe }]}>
                Photo Proof Attached
              </Text>
              <Text style={[styles.photoBannerSub, { color: palette.inkMuted }]}>
                Tap to view full timestamped photo
              </Text>
            </View>
            <Ionicons name="expand-outline" size={16} color={palette.safe} />
          </Pressable>
        ) : null}

        {/* Reassurance Note Banner if present */}
        {item.isChecked && item.lastNote ? (
          <Pressable
            onPress={() => onOpenNote(item)}
            style={[styles.noteBanner, { backgroundColor: `${palette.safe}14` }]}>
            <Ionicons name="document-text-outline" size={13} color={palette.safe} />
            <Text numberOfLines={2} style={[styles.noteText, { color: palette.ink }]}>
              {item.lastNote}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  accentStripe: {
    width: 5,
  },
  inner: {
    flex: 1,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 9,
    borderTopWidth: 1,
    gap: 8,
  },
  statusInfo: {
    flex: 1,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timestampText: {
    fontSize: 12,
    fontWeight: '600',
  },
  hintText: {
    fontSize: 12,
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
  },
  photoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: 12,
  },
  photoThumb: {
    width: 42,
    height: 42,
    borderRadius: 9,
  },
  photoMetaCol: {
    flex: 1,
    gap: 1,
  },
  photoBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  photoBannerSub: {
    fontSize: 11,
  },
});
