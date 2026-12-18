import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { createDefaultItems, Palette, Palettes } from '@/constants/safenest-theme';
import {
  AppSettings,
  CheckItem,
  HistoryEntry,
  PriorityLevel,
  RetentionDays,
  RoomZone,
  SafeNestState,
} from '@/types/safenest';
import { formatDayHeading, formatTime, getDayKey } from '@/utils/date';
import { pruneUnreferencedPhotos } from '@/utils/photo-storage';

const STORAGE_KEY = '@safenest/state_v1';

const DEFAULT_SETTINGS: AppSettings = {
  retentionDays: 30,
  themeMode: 'light',
  confirmCritical: false,
  hapticsEnabled: true,
};

function createInitialState(): SafeNestState {
  return {
    items: createDefaultItems(),
    history: [],
    settings: DEFAULT_SETTINGS,
  };
}

function pruneHistory(history: HistoryEntry[], retentionDays: RetentionDays): HistoryEntry[] {
  if (retentionDays === 0) return history;
  const cutoff = Date.now() - retentionDays * 86400000;
  return history.filter((entry) => entry.timestamp >= cutoff);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface NewItemInput {
  title: string;
  room: RoomZone;
  priority: PriorityLevel;
  icon: string;
  color: string;
  promptHint?: string;
}

interface SafeNestContextValue {
  isReady: boolean;
  items: CheckItem[];
  history: HistoryEntry[];
  settings: AppSettings;
  palette: Palette;
  lastOutingResetAt?: number;
  toggleCheck: (itemId: string, note?: string, mode?: 'manual' | 'walkthrough') => void;
  markChecked: (
    itemId: string,
    note?: string,
    mode?: 'manual' | 'walkthrough',
    photoUri?: string
  ) => void;
  attachPhotoProof: (
    itemId: string,
    photoUri: string,
    note?: string,
    mode?: 'manual' | 'walkthrough'
  ) => void;
  removeItemPhoto: (itemId: string) => void;
  updateItemNote: (itemId: string, note: string) => void;
  addItem: (input: NewItemInput) => void;
  updateItem: (itemId: string, input: Partial<NewItemInput>) => void;
  deleteItem: (itemId: string) => void;
  startFreshOuting: () => void;
  deleteHistoryEntry: (entryId: string) => void;
  deleteHistoryForDay: (dayKey: string) => void;
  clearAllHistory: () => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetToDefaults: () => void;
  exportSummaryText: () => string;
}

const SafeNestContext = createContext<SafeNestContextValue | null>(null);

export function SafeNestProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SafeNestState>(createInitialState);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<SafeNestState>;
          const mergedSettings: AppSettings = {
            ...DEFAULT_SETTINGS,
            ...(parsed.settings ?? {}),
          };
          const loadedItems = Array.isArray(parsed.items) ? parsed.items : createDefaultItems();
          const loadedHistory = Array.isArray(parsed.history)
            ? pruneHistory(parsed.history, mergedSettings.retentionDays)
            : [];
          setState({
            items: loadedItems,
            history: loadedHistory,
            settings: mergedSettings,
            lastOutingResetAt: parsed.lastOutingResetAt,
          });
        }
      } catch {
        // Fall back to default state on storage read failure
      } finally {
        if (active) setIsReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});

    // Automatically remove any saved proof photo files no longer referenced by items or history
    const activeUris = new Set<string>();
    for (const item of state.items) {
      if (item.lastPhotoUri) activeUris.add(item.lastPhotoUri);
    }
    for (const entry of state.history) {
      if (entry.photoUri) activeUris.add(entry.photoUri);
    }
    pruneUnreferencedPhotos(activeUris);
  }, [state, isReady]);

  const triggerHaptic = useCallback(
    (type: 'light' | 'success' | 'warning') => {
      if (!state.settings.hapticsEnabled || Platform.OS === 'web') return;
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else if (type === 'warning') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [state.settings.hapticsEnabled]
  );

  const toggleCheck = useCallback(
    (itemId: string, note?: string, mode: 'manual' | 'walkthrough' = 'manual') => {
      const now = Date.now();
      let checkedNow = false;

      setState((prev) => {
        const target = prev.items.find((i) => i.id === itemId);
        if (!target) return prev;

        const nextChecked = !target.isChecked;
        checkedNow = nextChecked;

        const updatedItems = prev.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                isChecked: nextChecked,
                lastCheckedAt: nextChecked ? now : item.lastCheckedAt,
                lastNote: nextChecked ? note?.trim() || undefined : item.lastNote,
              }
            : item
        );

        let updatedHistory = prev.history;
        if (nextChecked) {
          const entry: HistoryEntry = {
            id: makeId('log'),
            itemId: target.id,
            itemTitle: target.title,
            room: target.room,
            icon: target.icon,
            color: target.color,
            priority: target.priority,
            timestamp: now,
            note: note?.trim() || undefined,
            mode,
          };
          updatedHistory = pruneHistory([entry, ...prev.history], prev.settings.retentionDays);
        }

        return {
          ...prev,
          items: updatedItems,
          history: updatedHistory,
        };
      });

      triggerHaptic(checkedNow ? 'success' : 'light');
    },
    [triggerHaptic]
  );

  const markChecked = useCallback(
    (
      itemId: string,
      note?: string,
      mode: 'manual' | 'walkthrough' = 'walkthrough',
      photoUri?: string
    ) => {
      const now = Date.now();
      setState((prev) => {
        const target = prev.items.find((i) => i.id === itemId);
        if (!target) return prev;

        const updatedItems = prev.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                isChecked: true,
                lastCheckedAt: now,
                lastNote: note?.trim() || item.lastNote,
                lastPhotoUri: photoUri ?? item.lastPhotoUri,
              }
            : item
        );

        const entry: HistoryEntry = {
          id: makeId('log'),
          itemId: target.id,
          itemTitle: target.title,
          room: target.room,
          icon: target.icon,
          color: target.color,
          priority: target.priority,
          timestamp: now,
          note: note?.trim() || undefined,
          photoUri,
          mode,
        };

        return {
          ...prev,
          items: updatedItems,
          history: pruneHistory([entry, ...prev.history], prev.settings.retentionDays),
        };
      });
      triggerHaptic('success');
    },
    [triggerHaptic]
  );

  const attachPhotoProof = useCallback(
    (
      itemId: string,
      photoUri: string,
      note?: string,
      mode: 'manual' | 'walkthrough' = 'manual'
    ) => {
      const now = Date.now();
      setState((prev) => {
        const target = prev.items.find((i) => i.id === itemId);
        if (!target) return prev;

        const wasChecked = target.isChecked;
        const updatedItems = prev.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                isChecked: true,
                lastCheckedAt: wasChecked && item.lastCheckedAt ? item.lastCheckedAt : now,
                lastNote: note?.trim() ? note.trim() : item.lastNote,
                lastPhotoUri: photoUri,
              }
            : item
        );

        let updatedHistory = prev.history;
        if (!wasChecked) {
          const entry: HistoryEntry = {
            id: makeId('log'),
            itemId: target.id,
            itemTitle: target.title,
            room: target.room,
            icon: target.icon,
            color: target.color,
            priority: target.priority,
            timestamp: now,
            note: note?.trim() || undefined,
            photoUri,
            mode,
          };
          updatedHistory = pruneHistory([entry, ...prev.history], prev.settings.retentionDays);
        } else {
          let patched = false;
          updatedHistory = prev.history.map((h) => {
            if (!patched && h.itemId === itemId) {
              patched = true;
              return { ...h, photoUri };
            }
            return h;
          });
        }

        return {
          ...prev,
          items: updatedItems,
          history: updatedHistory,
        };
      });
      triggerHaptic('success');
    },
    [triggerHaptic]
  );

  const removeItemPhoto = useCallback(
    (itemId: string) => {
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === itemId ? { ...item, lastPhotoUri: undefined } : item
        ),
      }));
      triggerHaptic('light');
    },
    [triggerHaptic]
  );

  const updateItemNote = useCallback((itemId: string, note: string) => {
    const clean = note.trim();
    setState((prev) => {
      const updatedItems = prev.items.map((item) =>
        item.id === itemId ? { ...item, lastNote: clean || undefined } : item
      );
      // Also attach note to the most recent history entry for this item if logged recently
      let patched = false;
      const updatedHistory = prev.history.map((h) => {
        if (!patched && h.itemId === itemId) {
          patched = true;
          return { ...h, note: clean || undefined };
        }
        return h;
      });
      return { ...prev, items: updatedItems, history: updatedHistory };
    });
  }, []);

  const addItem = useCallback(
    (input: NewItemInput) => {
      const newItem: CheckItem = {
        id: makeId('chk'),
        title: input.title.trim(),
        room: input.room,
        priority: input.priority,
        icon: input.icon,
        color: input.color,
        promptHint: input.promptHint?.trim() || undefined,
        isChecked: false,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        items: [newItem, ...prev.items],
      }));
      triggerHaptic('success');
    },
    [triggerHaptic]
  );

  const updateItem = useCallback(
    (itemId: string, input: Partial<NewItemInput>) => {
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                ...input,
                title: input.title !== undefined ? input.title.trim() : item.title,
                promptHint:
                  input.promptHint !== undefined
                    ? input.promptHint.trim() || undefined
                    : item.promptHint,
              }
            : item
        ),
      }));
      triggerHaptic('light');
    },
    [triggerHaptic]
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== itemId),
      }));
      triggerHaptic('warning');
    },
    [triggerHaptic]
  );

  const startFreshOuting = useCallback(() => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({
        ...item,
        isChecked: false,
        lastNote: undefined,
        lastPhotoUri: undefined,
      })),
      lastOutingResetAt: Date.now(),
    }));
    triggerHaptic('light');
  }, [triggerHaptic]);

  const deleteHistoryEntry = useCallback(
    (entryId: string) => {
      setState((prev) => ({
        ...prev,
        history: prev.history.filter((entry) => entry.id !== entryId),
      }));
      triggerHaptic('warning');
    },
    [triggerHaptic]
  );

  const deleteHistoryForDay = useCallback(
    (dayKey: string) => {
      setState((prev) => ({
        ...prev,
        history: prev.history.filter((entry) => getDayKey(entry.timestamp) !== dayKey),
      }));
      triggerHaptic('warning');
    },
    [triggerHaptic]
  );

  const clearAllHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      history: [],
    }));
    triggerHaptic('warning');
  }, [triggerHaptic]);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => {
      const nextSettings: AppSettings = { ...prev.settings, ...partial };
      return {
        ...prev,
        settings: nextSettings,
        history: pruneHistory(prev.history, nextSettings.retentionDays),
      };
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    setState((prev) => ({
      ...prev,
      items: createDefaultItems(),
    }));
    triggerHaptic('light');
  }, [triggerHaptic]);

  const exportSummaryText = useCallback(() => {
    const checkedCount = state.items.filter((i) => i.isChecked).length;
    const lines: string[] = [
      'SafeNest Home Safety Log',
      `Status: ${checkedCount}/${state.items.length} checks secured`,
      '',
      '--- Current Checklist ---',
      ...state.items.map((item) => {
        const mark = item.isChecked ? '[x]' : '[ ]';
        const time = item.isChecked && item.lastCheckedAt ? ` (${formatTime(item.lastCheckedAt)})` : '';
        const note = item.lastNote ? ` — "${item.lastNote}"` : '';
        return `${mark} ${item.title}${time}${note}`;
      }),
      '',
      `--- Recent History (${Math.min(state.history.length, 25)} latest) ---`,
      ...state.history.slice(0, 25).map((entry) => {
        const day = formatDayHeading(getDayKey(entry.timestamp));
        const note = entry.note ? ` — "${entry.note}"` : '';
        return `• ${day} ${formatTime(entry.timestamp)} | ${entry.itemTitle}${note}`;
      }),
    ];
    return lines.join('\n');
  }, [state.items, state.history]);

  const palette = useMemo(() => Palettes[state.settings.themeMode], [state.settings.themeMode]);

  const value = useMemo<SafeNestContextValue>(
    () => ({
      isReady,
      items: state.items,
      history: state.history,
      settings: state.settings,
      palette,
      lastOutingResetAt: state.lastOutingResetAt,
      toggleCheck,
      markChecked,
      attachPhotoProof,
      removeItemPhoto,
      updateItemNote,
      addItem,
      updateItem,
      deleteItem,
      startFreshOuting,
      deleteHistoryEntry,
      deleteHistoryForDay,
      clearAllHistory,
      updateSettings,
      resetToDefaults,
      exportSummaryText,
    }),
    [
      isReady,
      state.items,
      state.history,
      state.settings,
      state.lastOutingResetAt,
      palette,
      toggleCheck,
      markChecked,
      attachPhotoProof,
      removeItemPhoto,
      updateItemNote,
      addItem,
      updateItem,
      deleteItem,
      startFreshOuting,
      deleteHistoryEntry,
      deleteHistoryForDay,
      clearAllHistory,
      updateSettings,
      resetToDefaults,
      exportSummaryText,
    ]
  );

  return <SafeNestContext.Provider value={value}>{children}</SafeNestContext.Provider>;
}

export function useSafeNest(): SafeNestContextValue {
  const ctx = useContext(SafeNestContext);
  if (!ctx) {
    throw new Error('useSafeNest must be used within SafeNestProvider');
  }
  return ctx;
}
