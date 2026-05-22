import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { COLLECTIONS } from '../config/firebase';
import { Comment, Post, User } from '../types';

export const addComment = async (postId: string, text: string): Promise<Comment> => {
  const currentUser = auth().currentUser;
  if (!currentUser) throw new Error('Authentication tələb olunur');

  const userDoc = await firestore().collection(COLLECTIONS.USERS).doc(currentUser.uid).get();
  const userData = userDoc.data() as User;

  const commentRef = firestore()
    .collection(COLLECTIONS.POSTS)
    .doc(postId)
    .collection(COLLECTIONS.COMMENTS)
    .doc();

  const newComment: Comment = {
    id: commentRef.id,
    postId,
    userId: currentUser.uid,
    username: userData.username,
    userPhotoURL: userData.photoURL,
    text,
    createdAt: Date.now(),
  };

  await commentRef.set(newComment);

  // Post-un comment sayını artır
  await firestore()
    .collection(COLLECTIONS.POSTS)
    .doc(postId)
    .update({ commentsCount: firestore.FieldValue.increment(1) });

  // Notification yarat
  const postDoc = await firestore().collection(COLLECTIONS.POSTS).doc(postId).get();
  const post = postDoc.data() as Post;
  if (post.userId !== currentUser.uid) {
    await firestore()
      .collection(COLLECTIONS.USERS)
      .doc(post.userId)
      .collection(COLLECTIONS.NOTIFICATIONS)
      .add({
        type: 'comment',
        fromUserId: currentUser.uid,
        fromUsername: userData.username,
        postId,
        read: false,
        createdAt: Date.now(),
      });
  }

  return newComment;
};

export const getComments = async (postId: string): Promise<Comment[]> => {
  const snapshot = await firestore()
    .collection(COLLECTIONS.POSTS)
    .doc(postId)
    .collection(COLLECTIONS.COMMENTS)
    .orderBy('createdAt', 'desc')
    .get();
  return snapshot.docs.map(doc => doc.data() as Comment);
};

export const deleteComment = async (postId: string, commentId: string): Promise<void> => {
  await firestore()
    .collection(COLLECTIONS.POSTS)
    .doc(postId)
    .collection(COLLECTIONS.COMMENTS)
    .doc(commentId)
    .delete();
  await firestore()
    .collection(COLLECTIONS.POSTS)
    .doc(postId)
    .update({ commentsCount: firestore.FieldValue.increment(-1) });
};
