import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types';
import * as authService from '../../services/authService';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  initialized: false,
};

export const register = createAsyncThunk(
  'auth/register',
  async (
    payload: { email: string; password: string; username: string; displayName: string },
    { rejectWithValue },
  ) => {
    try {
      return await authService.registerUser(
        payload.email,
        payload.password,
        payload.username,
        payload.displayName,
      );
    } catch (error: any) {
      return rejectWithValue(authService.getFriendlyAuthError(error.code) || error.message);
    }
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await authService.loginUser(payload.email, payload.password);
    } catch (error: any) {
      return rejectWithValue(authService.getFriendlyAuthError(error.code) || error.message);
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await authService.logoutUser();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.initialized = true;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    clearError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(register.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(login.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
      });
  },
});

export const { setUser, updateUser, clearError } = authSlice.actions;
export default authSlice.reducer;
