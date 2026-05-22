import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import auth from '@react-native-firebase/auth';
import { COLLECTIONS } from '../config/firebase';
import { Post, User } from '../types';

export const uploadImage = async (uri: string, path: string): Promise<string> => {
  const reference = storage().ref(path);
  await reference.putFile(uri);
  return await reference.getDownloadURL();
};

export const createPost = async (imageUri: string, caption: string): Promise<Post> => {
  const currentUser = auth().currentUser;
  if (!currentUser) throw new Error('Authentication tələb olunur');

  const userDoc = await firestore().collection(COLLECTIONS.USERS).doc(currentUser.uid).get();
  const userData = userDoc.data() as User;

  // Şəkli Storage-a yüklə
  const imagePath = `posts/${currentUser.uid}/${Date.now()}.jpg`;
  const imageURL = await uploadImage(imageUri, imagePath);

  const postRef = firestore().collection(COLLECTIONS.POSTS).doc();
  const newPost: Post = {
    id: postRef.id,
    userId: currentUser.uid,
    username: userData.username,
    userPhotoURL: userData.photoURL,
    imageURL,
    caption,
    likes: [],
    commentsCount: 0,
    createdAt: Date.now(),
  };

  await postRef.set(newPost);
  return newPost;
};

export const getFeedPosts = async (userId: string, limit: number = 20): Promise<Post[]> => {
  const userDoc = await firestore().collection(COLLECTIONS.USERS).doc(userId).get();
  const userData = userDoc.data() as User;
  const followingIds = [...(userData.following || []), userId];

  // Firestore "in" sorğusu max 10 elementi dəstəkləyir, ona görə chunk-larla
  const chunks: string[][] = [];
  for (let i = 0; i < followingIds.length; i += 10) {
    chunks.push(followingIds.slice(i, i + 10));
  }

  const allPosts: Post[] = [];
  for (const chunk of chunks) {
    const snapshot = await firestore()
      .collection(COLLECTIONS.POSTS)
      .where('userId', 'in', chunk)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();
    snapshot.forEach(doc => allPosts.push(doc.data() as Post));
  }

  return allPosts.sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
};

export const getUserPosts = async (userId: string): Promise<Post[]> => {
  const snapshot = await firestore()
    .collection(COLLECTIONS.POSTS)
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();
  return snapshot.docs.map(doc => doc.data() as Post);
};

export const toggleLike = async (postId: string, userId: string): Promise<boolean> => {
  const postRef = firestore().collection(COLLECTIONS.POSTS).doc(postId);
  const postDoc = await postRef.get();
  const post = postDoc.data() as Post;
  const isLiked = post.likes.includes(userId);

  await postRef.update({
    likes: isLiked
      ? firestore.FieldValue.arrayRemove(userId)
      : firestore.FieldValue.arrayUnion(userId),
  });

  // Like notification yarat
  if (!isLiked && post.userId !== userId) {
    await createNotification(post.userId, {
      type: 'like',
      fromUserId: userId,
      postId,
    });
  }

  return !isLiked;
};

export const deletePost = async (postId: string): Promise<void> => {
  await firestore().collection(COLLECTIONS.POSTS).doc(postId).delete();
};

const createNotification = async (
  toUserId: string,
  data: { type: 'like' | 'comment' | 'follow'; fromUserId: string; postId?: string },
) => {
  const fromUserDoc = await firestore().collection(COLLECTIONS.USERS).doc(data.fromUserId).get();
  const fromUser = fromUserDoc.data() as User;

  await firestore()
    .collection(COLLECTIONS.USERS)
    .doc(toUserId)
    .collection(COLLECTIONS.NOTIFICATIONS)
    .add({
      ...data,
      fromUsername: fromUser.username,
      read: false,
      createdAt: Date.now(),
    });
};
