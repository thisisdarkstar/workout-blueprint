import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

/**
 * Generate a clean, timestamped backup filename
 */
export function generateBackupFileName() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5).replace(':', '');
  return `workout_blueprint_backup_${dateStr}_${timeStr}.json`;
}

/**
 * Writes the backup JSON to the app's local document directory
 */
export async function writeBackupToLocalStorage(dataObj) {
  const fileName = generateBackupFileName();
  const jsonStr = typeof dataObj === 'string' ? dataObj : JSON.stringify(dataObj, null, 2);
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, jsonStr, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  const sizeKb = fileInfo.size ? (fileInfo.size / 1024).toFixed(1) : '0';

  return {
    fileName,
    fileUri,
    jsonStr,
    sizeKb,
  };
}

/**
 * Android Storage Access Framework (SAF): Allows the user to select
 * an exact folder (e.g. Downloads, Documents) and saves the .json file directly into it.
 */
export async function saveBackupToFolder(fileName, jsonStr) {
  if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
    try {
      const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (!permissions.granted) {
        return { success: false, reason: 'cancelled' };
      }

      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        permissions.directoryUri,
        fileName,
        'application/json'
      );

      await FileSystem.writeAsStringAsync(fileUri, jsonStr, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return { success: true, fileUri };
    } catch (err) {
      console.warn('saveBackupToFolder error:', err);
      return { success: false, error: err.message };
    }
  }

  return { success: false, reason: 'unsupported' };
}

/**
 * Shares the physical .json file via Android system share sheet.
 * Supports "Save to...", Google Drive, Files, WhatsApp, etc.
 */
export async function shareBackupFile(fileUri, fileName) {
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device');
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: 'application/json',
    dialogTitle: `Save ${fileName}`,
    UTI: 'public.json',
  });
}

/**
 * Validates whether the given parsed object has the expected backup format
 */
export function validateBackupData(dataObj) {
  if (!dataObj || typeof dataObj !== 'object') {
    throw new Error('File does not contain valid JSON.');
  }

  const d = dataObj.data;
  if (!d || typeof d !== 'object') {
    throw new Error('Invalid backup structure: missing "data" section.');
  }

  const workoutsCount = Array.isArray(d.workouts) ? d.workouts.length : 0;
  const weightsCount = Array.isArray(d.weights) ? d.weights.length : 0;
  const notesCount = Array.isArray(d.notes) ? d.notes.length : 0;
  const settingsCount = Array.isArray(d.settings) ? d.settings.length : 0;

  return {
    version: dataObj.version || '1.0.0',
    exportedAt: dataObj.exportedAt || null,
    workoutsCount,
    weightsCount,
    notesCount,
    settingsCount,
  };
}

/**
 * Opens the native Android File Picker to let the user select a backup .json file
 */
export async function pickBackupFile() {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/*', '*/*'],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { success: false, reason: 'cancelled' };
    }

    const asset = result.assets[0];
    const fileContent = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const parsed = JSON.parse(fileContent);
    const summary = validateBackupData(parsed);

    return {
      success: true,
      fileName: asset.name,
      fileSize: asset.size ? (asset.size / 1024).toFixed(1) + ' KB' : 'Unknown size',
      parsedData: parsed,
      summary,
    };
  } catch (err) {
    console.warn('pickBackupFile error:', err);
    return {
      success: false,
      error: err.message || 'Failed to read or parse the selected file.',
    };
  }
}
