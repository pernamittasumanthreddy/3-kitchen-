import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { getStoredTokens, setStoredTokens } from "../services/apiClient";
import { authService } from "../services/authService";
import type { AuthUser } from "../types/auth";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  hydrating: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: Boolean(getStoredTokens()?.access),
  hydrating: Boolean(getStoredTokens()?.access),
  error: null,
};

export const hydrateAuth = createAsyncThunk("auth/hydrate", async () => {
  const tokens = getStoredTokens();
  if (!tokens?.access) return null;
  return await authService.getProfile();
});

export const signOut = createAsyncThunk("auth/signOut", async () => {
  await authService.logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthenticatedUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.hydrating = false;
      state.error = null;
    },
    clearAuth(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.hydrating = false;
      setStoredTokens(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.pending, (state) => {
        state.hydrating = true;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.hydrating = false;
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.hydrating = false;
        state.user = null;
        state.isAuthenticated = false;
        setStoredTokens(null);
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { setAuthenticatedUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
