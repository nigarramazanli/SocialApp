import { Platform, Alert, Linking } from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  Permission,
} from 'react-native-permissions';

type PermissionType = 'camera' | 'photo' | 'notification';

const getPermission = (type: PermissionType): Permission | null => {
  if (Platform.OS === 'ios') {
    switch (type) {
      case 'camera':
        return PERMISSIONS.IOS.CAMERA;
      case 'photo':
        return PERMISSIONS.IOS.PHOTO_LIBRARY;
      case 'notification':
        return null; // iOS-da messaging vasitəsilə idarə olunur
      default:
        return null;
    }
  } else {
    switch (type) {
      case 'camera':
        return PERMISSIONS.ANDROID.CAMERA;
      case 'photo':
        // Android 13+ yeni icazə tələb edir
        return Platform.Version >= 33
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
      case 'notification':
        return Platform.Version >= 33 ? PERMISSIONS.ANDROID.POST_NOTIFICATIONS : null;
      default:
        return null;
    }
  }
};

export const requestPermission = async (type: PermissionType): Promise<boolean> => {
  const permission = getPermission(type);
  if (!permission) return true;

  const status = await check(permission);

  if (status === RESULTS.GRANTED) return true;

  if (status === RESULTS.BLOCKED) {
    Alert.alert(
      'İcazə tələb olunur',
      'Bu funksiyadan istifadə üçün ayarlardan icazə verməlisiniz',
      [
        { text: 'Ləğv et', style: 'cancel' },
        { text: 'Ayarlar', onPress: () => Linking.openSettings() },
      ],
    );
    return false;
  }

  const result = await request(permission);
  return result === RESULTS.GRANTED;
};

export const requestImagePickerPermissions = async (): Promise<boolean> => {
  const cameraGranted = await requestPermission('camera');
  const photoGranted = await requestPermission('photo');
  return cameraGranted && photoGranted;
};
