import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  modal: {
    isOpen: boolean;
    type: string | null;
    data: any;
  };
  toast: {
    isVisible: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration: number;
  };
  loading: {
    global: boolean;
    page: boolean;
    button: string | null;
  };
  search: {
    query: string;
    isOpen: boolean;
    results: any[];
  };
  filters: {
    isOpen: boolean;
    activeFilters: Record<string, any>;
  };
}

const initialState: UIState = {
  sidebarOpen: true,
  mobileMenuOpen: false,
  modal: {
    isOpen: false,
    type: null,
    data: null,
  },
  toast: {
    isVisible: false,
    type: 'info',
    message: '',
    duration: 4000,
  },
  loading: {
    global: false,
    page: false,
    button: null,
  },
  search: {
    query: '',
    isOpen: false,
    results: [],
  },
  filters: {
    isOpen: false,
    activeFilters: {},
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileMenuOpen = action.payload;
    },
    openModal: (state, action: PayloadAction<{ type: string; data?: any }>) => {
      state.modal = {
        isOpen: true,
        type: action.payload.type,
        data: action.payload.data || null,
      };
    },
    closeModal: (state) => {
      state.modal = {
        isOpen: false,
        type: null,
        data: null,
      };
    },
    showToast: (state, action: PayloadAction<{
      type: 'success' | 'error' | 'warning' | 'info';
      message: string;
      duration?: number;
    }>) => {
      state.toast = {
        isVisible: true,
        type: action.payload.type,
        message: action.payload.message,
        duration: action.payload.duration || 4000,
      };
    },
    hideToast: (state) => {
      state.toast = {
        ...state.toast,
        isVisible: false,
      };
    },
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setPageLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.page = action.payload;
    },
    setButtonLoading: (state, action: PayloadAction<string | null>) => {
      state.loading.button = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.search.query = action.payload;
    },
    setSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.search.isOpen = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<any[]>) => {
      state.search.results = action.payload;
    },
    setFiltersOpen: (state, action: PayloadAction<boolean>) => {
      state.filters.isOpen = action.payload;
    },
    setActiveFilters: (state, action: PayloadAction<Record<string, any>>) => {
      state.filters.activeFilters = action.payload;
    },
    clearActiveFilters: (state) => {
      state.filters.activeFilters = {};
    },
    resetUI: (state) => {
      state.sidebarOpen = true;
      state.mobileMenuOpen = false;
      state.modal = {
        isOpen: false,
        type: null,
        data: null,
      };
      state.toast = {
        isVisible: false,
        type: 'info',
        message: '',
        duration: 4000,
      };
      state.loading = {
        global: false,
        page: false,
        button: null,
      };
      state.search = {
        query: '',
        isOpen: false,
        results: [],
      };
      state.filters = {
        isOpen: false,
        activeFilters: {},
      };
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleMobileMenu,
  setMobileMenuOpen,
  openModal,
  closeModal,
  showToast,
  hideToast,
  setGlobalLoading,
  setPageLoading,
  setButtonLoading,
  setSearchQuery,
  setSearchOpen,
  setSearchResults,
  setFiltersOpen,
  setActiveFilters,
  clearActiveFilters,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
