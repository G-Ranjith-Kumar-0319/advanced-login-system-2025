import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Theme, getTheme, getAllThemes, defaultTheme } from "./themes";

interface ThemeContextType {
  currentTheme: Theme;
  themeName: string;
  setTheme: (themeName: string) => void;
  availableThemes: Theme[];
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeName, setThemeName] = useState<string>(defaultTheme);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(
    getTheme(defaultTheme)
  );

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("app-theme");
    const savedDarkMode = localStorage.getItem("app-dark-mode");

    if (savedTheme && Object.keys(getAllThemes()).includes(savedTheme)) {
      setThemeName(savedTheme);
      setCurrentTheme(getTheme(savedTheme));
    }

    if (savedDarkMode) {
      setIsDarkMode(savedDarkMode === "true");
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    const theme = getTheme(themeName);

    // Apply CSS custom properties
    root.style.setProperty("--color-primary", theme.colors.primary);
    root.style.setProperty("--color-secondary", theme.colors.secondary);
    root.style.setProperty("--color-accent", theme.colors.accent);
    root.style.setProperty(
      "--color-background",
      isDarkMode ? theme.colors.background : theme.colors.background
    );
    root.style.setProperty(
      "--color-surface",
      isDarkMode ? theme.colors.surface : theme.colors.surface
    );
    root.style.setProperty(
      "--color-text",
      isDarkMode ? theme.colors.text : theme.colors.text
    );
    root.style.setProperty(
      "--color-text-secondary",
      theme.colors.textSecondary
    );
    root.style.setProperty("--color-border", theme.colors.border);
    root.style.setProperty("--color-success", theme.colors.success);
    root.style.setProperty("--color-warning", theme.colors.warning);
    root.style.setProperty("--color-error", theme.colors.error);
    root.style.setProperty("--color-info", theme.colors.info);

    // Apply gradients
    root.style.setProperty("--gradient-primary", theme.gradients.primary);
    root.style.setProperty("--gradient-secondary", theme.gradients.secondary);
    root.style.setProperty("--gradient-background", theme.gradients.background);
    root.style.setProperty("--gradient-surface", theme.gradients.surface);

    // Apply shadows
    root.style.setProperty("--shadow-sm", theme.shadows.sm);
    root.style.setProperty("--shadow-md", theme.shadows.md);
    root.style.setProperty("--shadow-lg", theme.shadows.lg);
    root.style.setProperty("--shadow-xl", theme.shadows.xl);

    // Apply border radius
    root.style.setProperty("--border-radius", theme.borderRadius);

    // Apply spacing
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });

    // Apply dark mode class
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Apply theme-specific classes
    document.documentElement.className = document.documentElement.className
      .replace(/theme-\w+/g, "")
      .trim();
    document.documentElement.classList.add(`theme-${themeName}`);
  }, [themeName, isDarkMode]);

  const setTheme = (newThemeName: string) => {
    const theme = getTheme(newThemeName);
    setThemeName(newThemeName);
    setCurrentTheme(theme);
    localStorage.setItem("app-theme", newThemeName);
  };

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    localStorage.setItem("app-dark-mode", newDarkMode.toString());
  };

  const value: ThemeContextType = {
    currentTheme,
    themeName,
    setTheme,
    availableThemes: getAllThemes(),
    isDarkMode,
    toggleDarkMode,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
