export interface User {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  photoURL?: string;
  bio?: string;
  followers: string[];
  following: string[];
  createdAt: number;
  fcmToken?: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userPhotoURL?: string;
  imageURL: string;
  caption: string;
  likes: string[];
  commentsCount: number;
  createdAt: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  userPhotoURL?: string;
  text: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow';
  fromUserId: string;
  fromUsername: string;
  postId?: string;
  read: boolean;
  createdAt: number;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Feed: undefined;
  Search: undefined;
  CreatePost: undefined;
  Notifications: undefined;
  Profile: { userId?: string };
};

export type FeedStackParamList = {
  FeedScreen: undefined;
  PostDetail: { postId: string };
  UserProfile: { userId: string };
  Comments: { postId: string };
};
