export type RoomZone =
  | 'entryway'
  | 'kitchen'
  | 'living'
  | 'bedroom'
  | 'outdoor'
  | 'personal';

export type PriorityLevel = 'critical' | 'routine';

export type RetentionDays = 7 | 30 | 90 | 365 | 0; // 0 = Forever

export type AppThemeMode = 'light' | 'dark';

export interface CheckItem {
  id: string;
  title: string;
  room: RoomZone;
  priority: PriorityLevel;
  icon: string; // Ionicons glyph name
  color: string;
  promptHint?: string;
  isChecked: boolean;
  lastCheckedAt?: number;
  lastNote?: string;
  lastPhotoUri?: string;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  itemId: string;
  itemTitle: string;
  room: RoomZone;
  icon: string;
  color: string;
  priority: PriorityLevel;
  timestamp: number;
  note?: string;
  photoUri?: string;
  mode: 'manual' | 'walkthrough';
}

export interface AppSettings {
  retentionDays: RetentionDays;
  themeMode: AppThemeMode;
  confirmCritical: boolean;
  hapticsEnabled: boolean;
}

export interface SafeNestState {
  items: CheckItem[];
  history: HistoryEntry[];
  settings: AppSettings;
  lastOutingResetAt?: number;
}
