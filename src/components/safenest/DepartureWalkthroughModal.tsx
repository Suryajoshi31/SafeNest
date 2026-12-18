import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getRoomMeta } from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { formatTime } from '@/utils/date';
import { captureProofPhoto } from '@/utils/photo-storage';

interface DepartureWalkthroughModalProps {
  visible: boolean;
  onClose: () => void;
}

export function DepartureWalkthroughModal({ visible, onClose }: DepartureWalkthroughModalProps) {
  const { items, palette, markChecked } = useSafeNest();

  // Snapshot the queue of unchecked items when the modal opens (Critical items first!)
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [note, setNote] = useState('');
  const [stepPhotoUri, setStepPhotoUri] = useState<string | undefined>(undefined);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);

  useEffect(() => {
    if (visible) {
      const pending = items
        .filter((i) => !i.isChecked)
        .sort((a, b) => {
          if (a.priority === b.priority) return 0;
          return a.priority === 'critical' ? -1 : 1;
        })
        .map((i) => i.id);
      setQueueIds(pending);
      setStepIndex(0);
      setNote('');
      setStepPhotoUri(undefined);
      setVerifiedCount(0);
      setFinishedAt(pending.length === 0 ? Date.now() : null);
    }
  }, [visible]);

  const currentItem = useMemo(() => {
    const id = queueIds[stepIndex];
    return items.find((i) => i.id === id) ?? null;
  }, [items, queueIds, stepIndex]);

  const totalSteps = queueIds.length;
  const isDone = finishedAt !== null || !currentItem;

  const advance = (didVerify: boolean) => {
    if (currentItem && didVerify) {
      markChecked(currentItem.id, note, 'walkthrough', stepPhotoUri);
      setVerifiedCount((c) => c + 1);
    }
    setNote('');
    setStepPhotoUri(undefined);
    if (stepIndex + 1 >= totalSteps) {
      setFinishedAt(Date.now());
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleSnapStepPhoto = async () => {
    const uri = await captureProofPhoto();
    if (uri) {
      setStepPhotoUri(uri);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: palette.heroBg }]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <Ionicons name="walk-outline" size={20} color={palette.heroMuted} />
              <Text style={[styles.brandText, { color: palette.heroInk }]}>Leaving Home Mode</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: palette.heroSurface }]}>
              <Ionicons name="close" size={20} color={palette.heroInk} />
            </Pressable>
          </View>

          {!isDone && currentItem ? (
            <View style={styles.body}>
              {/* Progress Bar */}
              <View style={styles.progressWrap}>
                <Text style={[styles.stepCounter, { color: palette.heroMuted }]}>
                  STEP {stepIndex + 1} OF {totalSteps}
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: palette.heroSurface }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: palette.safe,
                        width: `${((stepIndex + 1) / totalSteps) * 100}%`,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Main Focused Verification Card */}
              <View
                style={[
                  styles.focusCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}>
                <View style={styles.focusBadgeRow}>
                  <View style={[styles.pill, { backgroundColor: palette.surfaceMuted }]}>
                    <Ionicons
                      name={getRoomMeta(currentItem.room).icon as keyof typeof Ionicons.glyphMap}
                      size={13}
                      color={palette.inkMuted}
                    />
                    <Text style={[styles.pillText, { color: palette.inkMuted }]}>
                      {getRoomMeta(currentItem.room).label}
                    </Text>
                  </View>
                  {currentItem.priority === 'critical' && (
                    <View style={[styles.pill, { backgroundColor: palette.warnSoft }]}>
                      <Ionicons name="flame" size={13} color={palette.warn} />
                      <Text style={[styles.pillText, { color: palette.warn }]}>Critical</Text>
                    </View>
                  )}
                </View>

                <View
                  style={[styles.bigIconCircle, { backgroundColor: `${currentItem.color}1C` }]}>
                  <Ionicons
                    name={currentItem.icon as keyof typeof Ionicons.glyphMap}
                    size={46}
                    color={currentItem.color}
                  />
                </View>

                <Text style={[styles.questionTitle, { color: palette.ink }]}>
                  {currentItem.title}
                </Text>

                {currentItem.promptHint ? (
                  <View style={[styles.hintBox, { backgroundColor: palette.bg }]}>
                    <Ionicons name="eye-outline" size={16} color={palette.primary} />
                    <Text style={[styles.hintText, { color: palette.inkMuted }]}>
                      {currentItem.promptHint}
                    </Text>
                  </View>
                ) : null}

                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Optional quick note (e.g., checked twice)"
                  placeholderTextColor={palette.inkSubtle}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.ink,
                    },
                  ]}
                />

                {/* Optional Photo Proof Capture */}
                {stepPhotoUri ? (
                  <View
                    style={[
                      styles.photoPreviewRow,
                      { backgroundColor: palette.safeSoft, borderColor: palette.safeBorder },
                    ]}>
                    <Image
                      source={{ uri: stepPhotoUri }}
                      style={styles.photoThumb}
                      contentFit="cover"
                    />
                    <Text style={[styles.photoAttachedText, { color: palette.safe }]}>
                      Proof photo ready
                    </Text>
                    <Pressable onPress={() => setStepPhotoUri(undefined)} hitSlop={8}>
                      <Ionicons name="close-circle" size={20} color={palette.safe} />
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    onPress={handleSnapStepPhoto}
                    style={[
                      styles.snapPhotoBtn,
                      { backgroundColor: palette.primarySoft, borderColor: palette.border },
                    ]}>
                    <Ionicons name="camera-outline" size={17} color={palette.primary} />
                    <Text style={[styles.snapPhotoText, { color: palette.primary }]}>
                      Snap Photo Proof (Optional)
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* Bottom Controls */}
              <View style={styles.controls}>
                <Pressable
                  onPress={() => advance(true)}
                  style={[styles.confirmBtn, { backgroundColor: palette.safe }]}>
                  <Ionicons name="shield-checkmark" size={22} color="#FFFFFF" />
                  <Text style={styles.confirmBtnText}>Yes, Verified & Safe</Text>
                </Pressable>

                <Pressable
                  onPress={() => advance(false)}
                  style={[styles.skipBtn, { backgroundColor: palette.heroSurface }]}>
                  <Text style={[styles.skipBtnText, { color: palette.heroMuted }]}>
                    Skip for now
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            /* Completion Certificate */
            <View style={styles.doneContainer}>
              <View style={[styles.doneCircle, { backgroundColor: `${palette.safe}26` }]}>
                <Ionicons name="shield-checkmark" size={62} color={palette.safe} />
              </View>
              <Text style={[styles.doneTitle, { color: palette.heroInk }]}>
                Peace of Mind Locked In
              </Text>
              <Text style={[styles.doneSub, { color: palette.heroMuted }]}>
                {verifiedCount > 0
                  ? `You verified ${verifiedCount} household check${verifiedCount === 1 ? '' : 's'} at ${formatTime(finishedAt ?? Date.now())}. Every check is saved in your history.`
                  : 'All your household checks are already secured. Have a calm, worry-free trip!'}
              </Text>

              <Pressable
                onPress={onClose}
                style={[styles.doneBtn, { backgroundColor: palette.safe }]}>
                <Text style={styles.doneBtnText}>Back to SafeNest</Text>
              </Pressable>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  progressWrap: {
    gap: 8,
  },
  stepCounter: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  focusCard: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  focusBadgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bigIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  questionTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    width: '100%',
  },
  hintText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  noteInput: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  snapPhotoBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  snapPhotoText: {
    fontSize: 13,
    fontWeight: '700',
  },
  photoPreviewRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  photoThumb: {
    width: 40,
    height: 40,
    borderRadius: 9,
  },
  photoAttachedText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  controls: {
    gap: 10,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 17,
    borderRadius: 18,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  skipBtn: {
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
  },
  skipBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  doneContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  doneCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  doneTitle: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  doneSub: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  doneBtn: {
    marginTop: 12,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 18,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
