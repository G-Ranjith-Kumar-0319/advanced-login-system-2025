import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  profile: any | null;
  healthProfile: any | null;
  preferences: {
    language: string;
    currency: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  } | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  healthProfile: null,
  preferences: null,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<any>) => {
      state.profile = action.payload;
    },
    setHealthProfile: (state, action: PayloadAction<any>) => {
      state.healthProfile = action.payload;
    },
    setPreferences: (state, action: PayloadAction<any>) => {
      state.preferences = action.payload;
    },
    updateProfile: (state, action: PayloadAction<Partial<any>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    updateHealthProfile: (state, action: PayloadAction<Partial<any>>) => {
      if (state.healthProfile) {
        state.healthProfile = { ...state.healthProfile, ...action.payload };
      }
    },
    updatePreferences: (state, action: PayloadAction<Partial<any>>) => {
      if (state.preferences) {
        state.preferences = { ...state.preferences, ...action.payload };
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearUser: (state) => {
      state.profile = null;
      state.healthProfile = null;
      state.preferences = null;
      state.error = null;
    },
  },
});

export const {
  setProfile,
  setHealthProfile,
  setPreferences,
  updateProfile,
  updateHealthProfile,
  updatePreferences,
  setLoading,
  setError,
  clearUser,
} = userSlice.actions;

export default userSlice.reducer;
