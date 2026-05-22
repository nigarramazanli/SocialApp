import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { COLLECTIONS } from '../config/firebase';
import { User } from '../types';

export const registerUser = async (
  email: string,
  password: string,
  username: string,
  displayName: string,
): Promise<User> => {
  // Username unikallığını yoxla
  const existingUser = await firestore()
    .collection(COLLECTIONS.USERS)
    .where('username', '==', username.toLowerCase())
    .get();

  if (!existingUser.empty) {
    throw new Error('Bu istifadəçi adı artıq mövcuddur');
  }

  const userCredential = await auth().createUserWithEmailAndPassword(email, password);
  const { uid } = userCredential.user;

  await userCredential.user.updateProfile({ displayName });

  const newUser: User = {
    uid,
    email,
    displayName,
    username: username.toLowerCase(),
    followers: [],
    following: [],
    createdAt: Date.now(),
  };

  await firestore().collection(COLLECTIONS.USERS).doc(uid).set(newUser);
  return newUser;
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  const userCredential = await auth().signInWithEmailAndPassword(email, password);
  const userDoc = await firestore()
    .collection(COLLECTIONS.USERS)
    .doc(userCredential.user.uid)
    .get();

  if (!userDoc.exists) {
    throw new Error('İstifadəçi məlumatı tapılmadı');
  }

  return userDoc.data() as User;
};

export const logoutUser = async (): Promise<void> => {
  await auth().signOut();
};

export const getCurrentUser = async (): Promise<User | null> => {
  const currentUser = auth().currentUser;
  if (!currentUser) return null;

  const userDoc = await firestore().collection(COLLECTIONS.USERS).doc(currentUser.uid).get();
  return userDoc.exists ? (userDoc.data() as User) : null;
};

export const updateUserProfile = async (
  uid: string,
  updates: Partial<User>,
): Promise<void> => {
  await firestore().collection(COLLECTIONS.USERS).doc(uid).update(updates);
};

export const getFriendlyAuthError = (code: string): string => {
  const errors: Record<string, string> = {
    'auth/email-already-in-use': 'Bu email artıq qeydiyyatdan keçib',
    'auth/invalid-email': 'Email formatı düzgün deyil',
    'auth/weak-password': 'Şifrə çox zəifdir (minimum 6 simvol)',
    'auth/user-not-found': 'İstifadəçi tapılmadı',
    'auth/wrong-password': 'Şifrə yanlışdır',
    'auth/invalid-credential': 'Email və ya şifrə yanlışdır',
    'auth/network-request-failed': 'İnternet bağlantısı yoxdur',
  };
  return errors[code] || 'Naməlum xəta baş verdi';
};
