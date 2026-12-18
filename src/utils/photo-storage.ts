import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';

const PHOTO_DIR_NAME = 'safenest-photos';

function getPhotoDir(): Directory {
  const dir = new Directory(Paths.document, PHOTO_DIR_NAME);
  if (!dir.exists) {
    dir.create({ idempotent: true, intermediates: true });
  }
  return dir;
}

function persistPhotoLocally(sourceUri: string): string {
  if (Platform.OS === 'web') {
    return sourceUri;
  }
  try {
    const dir = getPhotoDir();
    const filename = `proof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
    const src = new File(sourceUri);
    const dest = new File(dir, filename);
    src.copy(dest);
    return dest.uri;
  } catch {
    // Fallback to source URI if copy fails
    return sourceUri;
  }
}

async function launchLibraryFallback(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert(
      'Permission needed',
      'Allow photo library access in your phone settings to attach a proof photo.'
    );
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.6,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets?.[0]?.uri) {
    return null;
  }
  return persistPhotoLocally(result.assets[0].uri);
}

/**
 * Opens the device camera (with photo library fallback on web/emulators)
 * and persists the compressed proof photo into SafeNest's local app directory.
 */
export async function captureProofPhoto(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return launchLibraryFallback();
  }

  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Camera permission needed',
        'SafeNest needs camera access to snap a proof photo. You can also choose an existing photo instead.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Pick from Gallery',
            onPress: () => {
              // User can retry via gallery if needed
            },
          },
        ]
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.6,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return null;
    }

    return persistPhotoLocally(result.assets[0].uri);
  } catch {
    // Emulators without a camera throw here — gracefully fall back to library
    return launchLibraryFallback();
  }
}

export function deleteProofPhoto(uri?: string | null): void {
  if (!uri || Platform.OS === 'web') return;
  if (!uri.includes(PHOTO_DIR_NAME)) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore already-deleted or inaccessible files
  }
}

export function pruneUnreferencedPhotos(referencedUris: Set<string>): void {
  if (Platform.OS === 'web') return;
  try {
    const dir = new Directory(Paths.document, PHOTO_DIR_NAME);
    if (!dir.exists) return;
    const entries = dir.list();
    for (const entry of entries) {
      if (entry instanceof File && !referencedUris.has(entry.uri)) {
        try {
          entry.delete();
        } catch {
          // Ignore individual deletion failure
        }
      }
    }
  } catch {
    // Ignore directory read errors
  }
}
