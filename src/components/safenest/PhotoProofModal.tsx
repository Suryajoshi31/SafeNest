import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getRoomMeta } from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { RoomZone } from '@/types/safenest';
import { formatDayHeading, formatTime, getDayKey } from '@/utils/date';

export interface PhotoProofPreview {
  uri: string;
  title: string;
  room: RoomZone;
  timestamp: number;
  note?: string;
  itemId?: string;
}

interface PhotoProofModalProps {
  preview: PhotoProofPreview | null;
  onClose: () => void;
  onRetake?: () => void;
  onRemove?: () => void;
}

export function PhotoProofModal({
  preview,
  onClose,
  onRetake,
  onRemove,
}: PhotoProofModalProps) {
  const { palette } = useSafeNest();

  if (!preview) return null;

  const room = getRoomMeta(preview.room);
  const dayLabel = formatDayHeading(getDayKey(preview.timestamp));
  const timeLabel = formatTime(preview.timestamp);

  return (
    <Modal visible={!!preview} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.safe}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={[styles.verifiedBadge, { backgroundColor: `${palette.safe}2E` }]}>
              <Ionicons name="shield-checkmark" size={15} color="#34D399" />
              <Text style={styles.verifiedText}>VERIFIED PHOTO PROOF</Text>
            </View>

            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Image Frame */}
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: preview.uri }}
              style={styles.image}
              contentFit="contain"
              transition={180}
            />
          </View>

          {/* Bottom Metadata Card */}
          <View style={styles.metaCard}>
            <View style={styles.metaTop}>
              <View style={styles.metaTextCol}>
                <Text style={styles.metaTitle}>{preview.title}</Text>
                <View style={styles.metaRow}>
                  <Ionicons
                    name={room.icon as keyof typeof Ionicons.glyphMap}
                    size={13}
                    color="#A7C4BC"
                  />
                  <Text style={styles.metaSub}>{room.label}</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <Ionicons name="time-outline" size={13} color="#34D399" />
                  <Text style={styles.metaTime}>
                    {dayLabel} at {timeLabel}
                  </Text>
                </View>
              </View>
            </View>

            {preview.note ? (
              <View style={styles.noteBox}>
                <Ionicons name="document-text-outline" size={14} color="#A7C4BC" />
                <Text style={styles.noteText}>“{preview.note}”</Text>
              </View>
            ) : null}

            {(onRetake || onRemove) && (
              <View style={styles.actionsRow}>
                {onRetake && (
                  <Pressable onPress={onRetake} style={styles.retakeBtn}>
                    <Ionicons name="camera-outline" size={17} color="#091A17" />
                    <Text style={styles.retakeBtnText}>Retake Photo</Text>
                  </Pressable>
                )}
                {onRemove && (
                  <Pressable onPress={onRemove} style={styles.removeBtn}>
                    <Ionicons name="trash-outline" size={17} color="#FCA5A5" />
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 15, 13, 0.96)',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  verifiedText: {
    color: '#6EE7B7',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    flex: 1,
    marginVertical: 16,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#0D1715',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  metaCard: {
    backgroundColor: '#152420',
    borderRadius: 22,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#253C35',
  },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaTextCol: {
    flex: 1,
    gap: 5,
  },
  metaTitle: {
    color: '#F7F9F8',
    fontSize: 18,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaSub: {
    color: '#A7C4BC',
    fontSize: 12,
    fontWeight: '600',
  },
  metaDot: {
    color: '#5B766E',
  },
  metaTime: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '700',
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  noteText: {
    flex: 1,
    color: '#E2ECE8',
    fontSize: 13,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2DD4BF',
    paddingVertical: 12,
    borderRadius: 14,
  },
  retakeBtnText: {
    color: '#091A17',
    fontSize: 14,
    fontWeight: '800',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
  },
  removeBtnText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
  },
});
