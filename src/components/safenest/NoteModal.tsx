import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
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

import { useSafeNest } from '@/context/SafeNestContext';
import { CheckItem } from '@/types/safenest';

const QUICK_NOTES = [
  'Double-checked before leaving',
  'Tested handle twice',
  'Knob vertical & flame off',
  'Plug pulled completely out',
];

interface NoteModalProps {
  item: CheckItem | null;
  onClose: () => void;
}

export function NoteModal({ item, onClose }: NoteModalProps) {
  const { palette, updateItemNote } = useSafeNest();
  const [text, setText] = useState('');

  useEffect(() => {
    setText(item?.lastNote ?? '');
  }, [item]);

  if (!item) return null;

  const handleSave = () => {
    updateItemNote(item.id, text);
    onClose();
  };

  return (
    <Modal visible={!!item} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="shield-checkmark" size={20} color={palette.safe} />
              <Text style={[styles.title, { color: palette.ink }]}>Reassurance Note</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={palette.inkMuted} />
            </Pressable>
          </View>

          <Text style={[styles.subtitle, { color: palette.inkMuted }]}>
            Leave yourself a quick proof note for{' '}
            <Text style={{ fontWeight: '700', color: palette.ink }}>{item.title}</Text> so you
            never second-guess later.
          </Text>

          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="e.g., Double-bolted and pulled handle to test"
            placeholderTextColor={palette.inkSubtle}
            multiline
            style={[
              styles.input,
              {
                backgroundColor: palette.bg,
                borderColor: palette.border,
                color: palette.ink,
              },
            ]}
          />

          <View style={styles.chipsWrap}>
            {QUICK_NOTES.map((chip) => (
              <Pressable
                key={chip}
                onPress={() => setText(chip)}
                style={[
                  styles.chip,
                  { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
                ]}>
                <Text style={[styles.chipText, { color: palette.inkMuted }]}>{chip}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.actions}>
            {item.lastNote ? (
              <Pressable
                onPress={() => {
                  updateItemNote(item.id, '');
                  onClose();
                }}
                style={[styles.clearBtn, { backgroundColor: palette.dangerSoft }]}>
                <Text style={[styles.clearBtnText, { color: palette.danger }]}>Clear</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: palette.primary }]}>
              <Text style={[styles.saveBtnText, { color: palette.primaryInk }]}>Save Note</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 18, 16, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    minHeight: 82,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  clearBtn: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
