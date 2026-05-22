/**
 * Firebase konfiqurasiyası
 * 
 * React Native Firebase native SDK istifadə edir, ona görə də konfiqurasiya
 * fayllar vasitəsilə avtomatik yüklənir:
 * - Android: android/app/google-services.json
 * - iOS: ios/GoogleService-Info.plist
 * 
 * Firebase Console-da yaratdığınız proyektdən bu faylları endirin.
 */

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import messaging from '@react-native-firebase/messaging';

export { auth, firestore, storage, messaging };

export const COLLECTIONS = {
  USERS: 'users',
  POSTS: 'posts',
  COMMENTS: 'comments',
  NOTIFICATIONS: 'notifications',
} as const;
