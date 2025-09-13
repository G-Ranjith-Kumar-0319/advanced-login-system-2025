import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Doctor {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  specialization: string[];
  experience: number;
  consultationFee: number;
  rating: {
    average: number;
    count: number;
  };
  isVerified: boolean;
  isAvailable: boolean;
  consultationTypes: ('in-person' | 'video' | 'phone')[];
  profileImage?: string;
  bio?: string;
  languages: string[];
  availability: {
    workingDays: number[];
    workingHours: {
      start: string;
      end: string;
    };
  };
}

interface DoctorState {
  doctors: Doctor[];
  currentDoctor: Doctor | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    specialization?: string;
    location?: string;
    availability?: string;
    rating?: number;
    consultationType?: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  searchQuery: string;
}

const initialState: DoctorState = {
  doctors: [],
  currentDoctor: null,
  isLoading: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  searchQuery: '',
};

const doctorSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {
    setDoctors: (state, action: PayloadAction<Doctor[]>) => {
      state.doctors = action.payload;
    },
    addDoctor: (state, action: PayloadAction<Doctor>) => {
      state.doctors.unshift(action.payload);
    },
    updateDoctor: (state, action: PayloadAction<{ id: string; updates: Partial<Doctor> }>) => {
      const index = state.doctors.findIndex(doctor => doctor.id === action.payload.id);
      if (index !== -1) {
        state.doctors[index] = { ...state.doctors[index], ...action.payload.updates };
      }
    },
    removeDoctor: (state, action: PayloadAction<string>) => {
      state.doctors = state.doctors.filter(doctor => doctor.id !== action.payload);
    },
    setCurrentDoctor: (state, action: PayloadAction<Doctor | null>) => {
      state.currentDoctor = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<DoctorState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action: PayloadAction<Partial<DoctorState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearDoctors: (state) => {
      state.doctors = [];
      state.currentDoctor = null;
      state.error = null;
    },
  },
});

export const {
  setDoctors,
  addDoctor,
  updateDoctor,
  removeDoctor,
  setCurrentDoctor,
  setFilters,
  setPagination,
  setSearchQuery,
  setLoading,
  setError,
  clearDoctors,
} = doctorSlice.actions;

export default doctorSlice.reducer;
