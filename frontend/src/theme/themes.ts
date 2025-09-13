export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface ThemeGradients {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
}

export interface ThemeShadows {
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

export interface Theme {
  name: string;
  colors: ThemeColors;
  gradients: ThemeGradients;
  shadows: ThemeShadows;
  borderRadius: string;
  spacing: Record<string, string>;
}

export const themes: Record<string, Theme> = {
  // Modern Medical Theme
  medical: {
    name: "Medical Professional",
    colors: {
      primary: "#3B82F6",
      secondary: "#1E40AF",
      accent: "#06B6D4",
      background: "#F8FAFC",
      surface: "#FFFFFF",
      text: "#1E293B",
      textSecondary: "#64748B",
      border: "#E2E8F0",
      success: "#10B981",
      warning: "#F59E0B",
      error: "#EF4444",
      info: "#3B82F6",
    },
    gradients: {
      primary: "linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)",
      secondary: "linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)",
      background: "linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    },
    borderRadius: "0.75rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Elegant Purple Theme
  elegant: {
    name: "Elegant Purple",
    colors: {
      primary: "#8B5CF6",
      secondary: "#7C3AED",
      accent: "#A855F7",
      background: "#FAF5FF",
      surface: "#FFFFFF",
      text: "#1F2937",
      textSecondary: "#6B7280",
      border: "#E5E7EB",
      success: "#059669",
      warning: "#D97706",
      error: "#DC2626",
      info: "#2563EB",
    },
    gradients: {
      primary: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
      secondary: "linear-gradient(135deg, #A855F7 0%, #9333EA 100%)",
      background: "linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(139, 92, 246, 0.05)",
      md: "0 4px 6px -1px rgba(139, 92, 246, 0.1), 0 2px 4px -1px rgba(139, 92, 246, 0.06)",
      lg: "0 10px 15px -3px rgba(139, 92, 246, 0.1), 0 4px 6px -2px rgba(139, 92, 246, 0.05)",
      xl: "0 20px 25px -5px rgba(139, 92, 246, 0.1), 0 10px 10px -5px rgba(139, 92, 246, 0.04)",
    },
    borderRadius: "1rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Ocean Blue Theme
  ocean: {
    name: "Ocean Blue",
    colors: {
      primary: "#0EA5E9",
      secondary: "#0284C7",
      accent: "#06B6D4",
      background: "#F0F9FF",
      surface: "#FFFFFF",
      text: "#0F172A",
      textSecondary: "#475569",
      border: "#CBD5E1",
      success: "#059669",
      warning: "#EA580C",
      error: "#DC2626",
      info: "#0EA5E9",
    },
    gradients: {
      primary: "linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)",
      secondary: "linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)",
      background: "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(14, 165, 233, 0.05)",
      md: "0 4px 6px -1px rgba(14, 165, 233, 0.1), 0 2px 4px -1px rgba(14, 165, 233, 0.06)",
      lg: "0 10px 15px -3px rgba(14, 165, 233, 0.1), 0 4px 6px -2px rgba(14, 165, 233, 0.05)",
      xl: "0 20px 25px -5px rgba(14, 165, 233, 0.1), 0 10px 10px -5px rgba(14, 165, 233, 0.04)",
    },
    borderRadius: "0.5rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Forest Green Theme
  forest: {
    name: "Forest Green",
    colors: {
      primary: "#059669",
      secondary: "#047857",
      accent: "#10B981",
      background: "#F0FDF4",
      surface: "#FFFFFF",
      text: "#064E3B",
      textSecondary: "#6B7280",
      border: "#D1FAE5",
      success: "#059669",
      warning: "#D97706",
      error: "#DC2626",
      info: "#0EA5E9",
    },
    gradients: {
      primary: "linear-gradient(135deg, #059669 0%, #047857 100%)",
      secondary: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
      background: "linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(5, 150, 105, 0.05)",
      md: "0 4px 6px -1px rgba(5, 150, 105, 0.1), 0 2px 4px -1px rgba(5, 150, 105, 0.06)",
      lg: "0 10px 15px -3px rgba(5, 150, 105, 0.1), 0 4px 6px -2px rgba(5, 150, 105, 0.05)",
      xl: "0 20px 25px -5px rgba(5, 150, 105, 0.1), 0 10px 10px -5px rgba(5, 150, 105, 0.04)",
    },
    borderRadius: "1.25rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Sunset Orange Theme
  sunset: {
    name: "Sunset Orange",
    colors: {
      primary: "#F97316",
      secondary: "#EA580C",
      accent: "#FB923C",
      background: "#FFF7ED",
      surface: "#FFFFFF",
      text: "#9A3412",
      textSecondary: "#78716C",
      border: "#FED7AA",
      success: "#059669",
      warning: "#D97706",
      error: "#DC2626",
      info: "#0EA5E9",
    },
    gradients: {
      primary: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
      secondary: "linear-gradient(135deg, #FB923C 0%, #F97316 100%)",
      background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(249, 115, 22, 0.05)",
      md: "0 4px 6px -1px rgba(249, 115, 22, 0.1), 0 2px 4px -1px rgba(249, 115, 22, 0.06)",
      lg: "0 10px 15px -3px rgba(249, 115, 22, 0.1), 0 4px 6px -2px rgba(249, 115, 22, 0.05)",
      xl: "0 20px 25px -5px rgba(249, 115, 22, 0.1), 0 10px 10px -5px rgba(249, 115, 22, 0.04)",
    },
    borderRadius: "0.875rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Rose Pink Theme
  rose: {
    name: "Rose Pink",
    colors: {
      primary: "#E11D48",
      secondary: "#BE123C",
      accent: "#F43F5E",
      background: "#FFF1F2",
      surface: "#FFFFFF",
      text: "#881337",
      textSecondary: "#9F1239",
      border: "#FECDD3",
      success: "#059669",
      warning: "#D97706",
      error: "#DC2626",
      info: "#0EA5E9",
    },
    gradients: {
      primary: "linear-gradient(135deg, #E11D48 0%, #BE123C 100%)",
      secondary: "linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)",
      background: "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)",
      surface: "linear-gradient(135deg, #FFFFFF 0%, #FFF1F2 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(225, 29, 72, 0.05)",
      md: "0 4px 6px -1px rgba(225, 29, 72, 0.1), 0 2px 4px -1px rgba(225, 29, 72, 0.06)",
      lg: "0 10px 15px -3px rgba(225, 29, 72, 0.1), 0 4px 6px -2px rgba(225, 29, 72, 0.05)",
      xl: "0 20px 25px -5px rgba(225, 29, 72, 0.1), 0 10px 10px -5px rgba(225, 29, 72, 0.04)",
    },
    borderRadius: "1.125rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },

  // Dark Professional Theme
  dark: {
    name: "Dark Professional",
    colors: {
      primary: "#6366F1",
      secondary: "#4F46E5",
      accent: "#8B5CF6",
      background: "#0F172A",
      surface: "#1E293B",
      text: "#F8FAFC",
      textSecondary: "#CBD5E1",
      border: "#334155",
      success: "#10B981",
      warning: "#F59E0B",
      error: "#EF4444",
      info: "#06B6D4",
    },
    gradients: {
      primary: "linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)",
      secondary: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
      background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
      surface: "linear-gradient(135deg, #1E293B 0%, #334155 100%)",
    },
    shadows: {
      sm: "0 1px 2px 0 rgba(0, 0, 0, 0.3)",
      md: "0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3)",
      lg: "0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)",
      xl: "0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.3)",
    },
    borderRadius: "0.75rem",
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },
};

export const defaultTheme = "medical";

export const getTheme = (themeName: string): Theme => {
  return themes[themeName] || themes[defaultTheme];
};

export const getAllThemes = (): Theme[] => {
  return Object.values(themes);
};

export const getThemeNames = (): string[] => {
  return Object.keys(themes);
};
