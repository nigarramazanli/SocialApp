import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { PermissionsAndroid, Platform } from 'react-native';
import { COLLECTIONS } from '../config/firebase';

export const requestUserPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) return false;
  }

  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    await saveFcmToken();
  }

  return enabled;
};

export const saveFcmToken = async (): Promise<void> => {
  try {
    const token = await messaging().getToken();
    const currentUser = auth().currentUser;
    if (currentUser && token) {
      await firestore()
        .collection(COLLECTIONS.USERS)
        .doc(currentUser.uid)
        .update({ fcmToken: token });
    }
  } catch (error) {
    console.error('FCM token saxlanılarkən xəta:', error);
  }
};

export const setupNotificationListeners = () => {
  // Foreground mesajlar
  const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
    console.log('Foreground notification:', remoteMessage);
    // Bu yerdə in-app banner göstərmək olar
  });

  // Background-dan açılma
  const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('App background-dan açıldı:', remoteMessage);
    // Navigation logikası
  });

  // Token yenilənməsi
  const unsubscribeTokenRefresh = messaging().onTokenRefresh(token => {
    const currentUser = auth().currentUser;
    if (currentUser) {
      firestore()
        .collection(COLLECTIONS.USERS)
        .doc(currentUser.uid)
        .update({ fcmToken: token });
    }
  });

  return () => {
    unsubscribeForeground();
    unsubscribeBackground();
    unsubscribeTokenRefresh();
  };
};
