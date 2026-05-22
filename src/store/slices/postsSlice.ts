import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Post } from '../../types';
import * as postService from '../../services/postService';

interface PostsState {
  feed: Post[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
}

const initialState: PostsState = {
  feed: [],
  loading: false,
  refreshing: false,
  error: null,
};

export const fetchFeed = createAsyncThunk(
  'posts/fetchFeed',
  async (userId: string) => {
    return await postService.getFeedPosts(userId);
  },
);

export const createNewPost = createAsyncThunk(
  'posts/create',
  async (payload: { imageUri: string; caption: string }) => {
    return await postService.createPost(payload.imageUri, payload.caption);
  },
);

export const likePost = createAsyncThunk(
  'posts/like',
  async (payload: { postId: string; userId: string }) => {
    const liked = await postService.toggleLike(payload.postId, payload.userId);
    return { postId: payload.postId, userId: payload.userId, liked };
  },
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setRefreshing: (state, action: PayloadAction<boolean>) => {
      state.refreshing = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFeed.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.feed = action.payload;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.error = action.error.message || 'Feed yüklənərkən xəta';
      })
      .addCase(createNewPost.fulfilled, (state, action) => {
        state.feed.unshift(action.payload);
      })
      .addCase(likePost.fulfilled, (state, action) => {
        const { postId, userId, liked } = action.payload;
        const post = state.feed.find(p => p.id === postId);
        if (post) {
          if (liked) {
            post.likes.push(userId);
          } else {
            post.likes = post.likes.filter(id => id !== userId);
          }
        }
      });
  },
});

export const { setRefreshing } = postsSlice.actions;
export default postsSlice.reducer;
