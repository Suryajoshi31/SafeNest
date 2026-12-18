import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ACCENT_COLORS,
  CHECK_TEMPLATES,
  getRoomMeta,
  ICON_CATALOG,
  ROOMS,
} from '@/constants/safenest-theme';
import { useSafeNest } from '@/context/SafeNestContext';
import { CheckItem, PriorityLevel, RoomZone } from '@/types/safenest';

interface AddEditItemModalProps {
  visible: boolean;
  editingItem: CheckItem | null;
  onClose: () => void;
}

export function AddEditItemModal({ visible, editingItem, onClose }: AddEditItemModalProps) {
  const { palette, addItem, updateItem, deleteItem } = useSafeNest();

  const [title, setTitle] = useState('');
  const [promptHint, setPromptHint] = useState('');
  const [room, setRoom] = useState<RoomZone>('entryway');
  const [priority, setPriority] = useState<PriorityLevel>('critical');
  const [icon, setIcon] = useState('lock-closed-outline');
  const [color, setColor] = useState(ACCENT_COLORS[0]);

  useEffect(() => {
    if (!visible) return;
    if (editingItem) {
      setTitle(editingItem.title);
      setPromptHint(editingItem.promptHint ?? '');
      setRoom(editingItem.room);
      setPriority(editingItem.priority);
      setIcon(editingItem.icon);
      setColor(editingItem.color);
    } else {
      setTitle('');
      setPromptHint('');
      setRoom('entryway');
      setPriority('critical');
      setIcon('lock-closed-outline');
      setColor(ACCENT_COLORS[0]);
    }
  }, [visible, editingItem]);

  const canSave = title.trim().length > 0;
  const activeRoom = getRoomMeta(room);

  const handleSave = () => {
    if (!canSave) return;
    if (editingItem) {
      updateItem(editingItem.id, {
        title,
        promptHint,
        room,
        priority,
        icon,
        color,
      });
    } else {
      addItem({
        title,
        promptHint,
        room,
        priority,
        icon,
        color,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (!editingItem) return;
    Alert.alert(
      'Delete household check?',
      `"${editingItem.title}" will be removed from your checklist. Past history entries will remain safely stored.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteItem(editingItem.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: palette.bg }]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: palette.border }]}>
            <Pressable onPress={onClose} style={[styles.headerBtn, { backgroundColor: palette.surfaceMuted }]}>
              <Ionicons name="close" size={20} color={palette.ink} />
            </Pressable>
            <Text style={[styles.headerTitle, { color: palette.ink }]}>
              {editingItem ? 'Edit Safety Check' : 'New Safety Check'}
            </Text>
            {editingItem ? (
              <Pressable
                onPress={handleDelete}
                style={[styles.headerBtn, { backgroundColor: palette.dangerSoft }]}>
                <Ionicons name="trash-outline" size={18} color={palette.danger} />
              </Pressable>
            ) : (
              <View style={styles.headerBtnPlaceholder} />
            )}
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            {/* Live Preview Card */}
            <View
              style={[
                styles.previewCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <View style={[styles.previewStripe, { backgroundColor: color }]} />
              <View style={styles.previewInner}>
                <View style={[styles.previewIconBox, { backgroundColor: `${color}1C` }]}>
                  <Ionicons
                    name={icon as keyof typeof Ionicons.glyphMap}
                    size={24}
                    color={color}
                  />
                </View>
                <View style={styles.previewTextCol}>
                  <Text numberOfLines={1} style={[styles.previewTitle, { color: palette.ink }]}>
                    {title.trim() || 'e.g., Locked the back door'}
                  </Text>
                  <View style={styles.previewMetaRow}>
                    <Text style={[styles.previewMeta, { color: palette.inkMuted }]}>
                      {activeRoom.label}
                    </Text>
                    <Text style={[styles.previewDot, { color: palette.inkSubtle }]}>•</Text>
                    <Text
                      style={[
                        styles.previewMeta,
                        { color: priority === 'critical' ? palette.warn : palette.inkMuted },
                      ]}>
                      {priority === 'critical' ? 'Critical Safety' : 'Routine'}
                    </Text>
                  </View>
                </View>
                <View style={[styles.previewBadge, { backgroundColor: palette.surfaceMuted }]}>
                  <Text style={[styles.previewBadgeText, { color: palette.inkMuted }]}>Preview</Text>
                </View>
              </View>
            </View>

            {/* Quick Templates (only when creating new) */}
            {!editingItem && (
              <View style={styles.section}>
                <Text style={[styles.label, { color: palette.inkMuted }]}>QUICK TEMPLATES</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.templateRow}>
                  {CHECK_TEMPLATES.map((tpl) => (
                    <Pressable
                      key={tpl.title}
                      onPress={() => {
                        setTitle(tpl.title);
                        setPromptHint(tpl.promptHint);
                        setRoom(tpl.room);
                        setPriority(tpl.priority);
                        setIcon(tpl.icon);
                        setColor(tpl.color);
                      }}
                      style={[
                        styles.templateChip,
                        {
                          backgroundColor: palette.surface,
                          borderColor: title === tpl.title ? palette.primary : palette.border,
                        },
                      ]}>
                      <Ionicons
                        name={tpl.icon as keyof typeof Ionicons.glyphMap}
                        size={14}
                        color={tpl.color}
                      />
                      <Text style={[styles.templateChipText, { color: palette.ink }]}>
                        {tpl.title}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Name Input */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>WHAT ARE YOU CHECKING?</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Gas stove turned off, Main gate locked..."
                placeholderTextColor={palette.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            {/* Reassurance Cue Input */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>
                VERIFICATION CUE (OPTIONAL)
              </Text>
              <TextInput
                value={promptHint}
                onChangeText={setPromptHint}
                placeholder="e.g., Knob vertical & gas regulator closed"
                placeholderTextColor={palette.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            {/* Priority Toggle */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>PRIORITY LEVEL</Text>
              <View style={styles.priorityRow}>
                <Pressable
                  onPress={() => setPriority('critical')}
                  style={[
                    styles.priorityCard,
                    {
                      backgroundColor:
                        priority === 'critical' ? palette.warnSoft : palette.surface,
                      borderColor:
                        priority === 'critical' ? palette.warn : palette.border,
                    },
                  ]}>
                  <Ionicons
                    name="flame"
                    size={18}
                    color={priority === 'critical' ? palette.warn : palette.inkMuted}
                  />
                  <View style={styles.priorityTextCol}>
                    <Text style={[styles.priorityTitle, { color: palette.ink }]}>Critical</Text>
                    <Text style={[styles.prioritySub, { color: palette.inkMuted }]}>
                      Gas, locks, iron
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setPriority('routine')}
                  style={[
                    styles.priorityCard,
                    {
                      backgroundColor:
                        priority === 'routine' ? palette.primarySoft : palette.surface,
                      borderColor:
                        priority === 'routine' ? palette.primary : palette.border,
                    },
                  ]}>
                  <Ionicons
                    name="leaf"
                    size={18}
                    color={priority === 'routine' ? palette.primary : palette.inkMuted}
                  />
                  <View style={styles.priorityTextCol}>
                    <Text style={[styles.priorityTitle, { color: palette.ink }]}>Routine</Text>
                    <Text style={[styles.prioritySub, { color: palette.inkMuted }]}>
                      Lights, pet, meds
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>

            {/* Room Zone */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>ROOM OR ZONE</Text>
              <View style={styles.roomGrid}>
                {ROOMS.map((r) => {
                  const selected = r.id === room;
                  return (
                    <Pressable
                      key={r.id}
                      onPress={() => setRoom(r.id)}
                      style={[
                        styles.roomChip,
                        {
                          backgroundColor: selected ? palette.primary : palette.surface,
                          borderColor: selected ? palette.primary : palette.border,
                        },
                      ]}>
                      <Ionicons
                        name={r.icon as keyof typeof Ionicons.glyphMap}
                        size={15}
                        color={selected ? palette.primaryInk : palette.inkMuted}
                      />
                      <Text
                        style={[
                          styles.roomChipText,
                          { color: selected ? palette.primaryInk : palette.ink },
                        ]}>
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Accent Color */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>ACCENT COLOR</Text>
              <View style={styles.colorRow}>
                {ACCENT_COLORS.map((c) => {
                  const selected = c === color;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setColor(c)}
                      style={[
                        styles.colorCircle,
                        {
                          backgroundColor: c,
                          borderColor: selected ? palette.ink : 'transparent',
                          transform: [{ scale: selected ? 1.12 : 1 }],
                        },
                      ]}>
                      {selected && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Icon Grid */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: palette.inkMuted }]}>ICON</Text>
              <View style={styles.iconGrid}>
                {ICON_CATALOG.map((ic) => {
                  const selected = ic.name === icon;
                  return (
                    <Pressable
                      key={ic.name}
                      onPress={() => setIcon(ic.name)}
                      style={[
                        styles.iconCell,
                        {
                          backgroundColor: selected ? color : palette.surface,
                          borderColor: selected ? color : palette.border,
                        },
                      ]}>
                      <Ionicons
                        name={ic.name as keyof typeof Ionicons.glyphMap}
                        size={21}
                        color={selected ? '#FFFFFF' : palette.inkMuted}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Sticky Footer Save Button */}
          <View style={[styles.footer, { backgroundColor: palette.bg, borderTopColor: palette.border }]}>
            <Pressable
              disabled={!canSave}
              onPress={handleSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: canSave ? palette.primary : palette.surfaceMuted,
                },
              ]}>
              <Ionicons
                name={editingItem ? 'checkmark-circle' : 'add-circle'}
                size={20}
                color={canSave ? palette.primaryInk : palette.inkSubtle}
              />
              <Text
                style={[
                  styles.saveBtnText,
                  { color: canSave ? palette.primaryInk : palette.inkSubtle },
                ]}>
                {editingItem ? 'Save Changes' : 'Add to SafeNest'}
              </Text>
            </Pressable>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBtnPlaceholder: {
    width: 36,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 18,
    gap: 20,
    paddingBottom: 32,
  },
  previewCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  previewStripe: {
    width: 5,
  },
  previewInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  previewIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTextCol: {
    flex: 1,
    gap: 3,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  previewMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewMeta: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewDot: {
    fontSize: 12,
  },
  previewBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  section: {
    gap: 9,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  templateRow: {
    gap: 8,
    paddingRight: 16,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  templateChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  priorityTextCol: {
    flex: 1,
  },
  priorityTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  prioritySub: {
    fontSize: 11,
  },
  roomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  roomChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconCell: {
    width: 50,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
