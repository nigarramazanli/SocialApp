import firestore from '@react-native-firebase/firestore';
import { COLLECTIONS } from '../config/firebase';
import { User } from '../types';

export const followUser = async (currentUserId: string, targetUserId: string): Promise<void> => {
  const batch = firestore().batch();

  const currentUserRef = firestore().collection(COLLECTIONS.USERS).doc(currentUserId);
  const targetUserRef = firestore().collection(COLLECTIONS.USERS).doc(targetUserId);

  batch.update(currentUserRef, {
    following: firestore.FieldValue.arrayUnion(targetUserId),
  });
  batch.update(targetUserRef, {
    followers: firestore.FieldValue.arrayUnion(currentUserId),
  });

  await batch.commit();

  // Notification yarat
  const currentUserDoc = await currentUserRef.get();
  const currentUser = currentUserDoc.data() as User;
  await firestore()
    .collection(COLLECTIONS.USERS)
    .doc(targetUserId)
    .collection(COLLECTIONS.NOTIFICATIONS)
    .add({
      type: 'follow',
      fromUserId: currentUserId,
      fromUsername: currentUser.username,
      read: false,
      createdAt: Date.now(),
    });
};

export const unfollowUser = async (currentUserId: string, targetUserId: string): Promise<void> => {
  const batch = firestore().batch();

  batch.update(firestore().collection(COLLECTIONS.USERS).doc(currentUserId), {
    following: firestore.FieldValue.arrayRemove(targetUserId),
  });
  batch.update(firestore().collection(COLLECTIONS.USERS).doc(targetUserId), {
    followers: firestore.FieldValue.arrayRemove(currentUserId),
  });

  await batch.commit();
};

export const searchUsers = async (searchTerm: string): Promise<User[]> => {
  if (!searchTerm.trim()) return [];

  const term = searchTerm.toLowerCase();
  const snapshot = await firestore()
    .collection(COLLECTIONS.USERS)
    .orderBy('username')
    .startAt(term)
    .endAt(term + '\uf8ff')
    .limit(20)
    .get();

  return snapshot.docs.map(doc => doc.data() as User);
};

export const getUserById = async (userId: string): Promise<User | null> => {
  const doc = await firestore().collection(COLLECTIONS.USERS).doc(userId).get();
  return doc.exists ? (doc.data() as User) : null;
};
