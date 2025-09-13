import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import { setTheme } from "../store/slices/themeSlice";
import { useEffect } from "react";

// Try to use the new theme system if available
let useNewThemeSystem: any = null;
try {
  const { useTheme: newThemeHook } = require("../theme/ThemeProvider");
  useNewThemeSystem = newThemeHook;
} catch {
  // New theme system not available, use fallback
}

export const useTheme = () => {
  const { theme } = useSelector((state: RootState) => state.theme);
  const dispatch = useDispatch();

  // Use the new theme system if available
  let newThemeSystem;
  try {
    if (useNewThemeSystem) {
      newThemeSystem = useNewThemeSystem();
    }
  } catch {
    newThemeSystem = null;
  }

  const toggleTheme = () => {
    if (newThemeSystem) {
      newThemeSystem.toggleDarkMode();
    } else {
      const newTheme = theme === "light" ? "dark" : "light";
      dispatch(setTheme(newTheme));
    }
  };

  const setLightTheme = () => {
    if (newThemeSystem) {
      newThemeSystem.toggleDarkMode(); // Toggle to light if currently dark
    } else {
      dispatch(setTheme("light"));
    }
  };

  const setDarkTheme = () => {
    if (newThemeSystem) {
      if (!newThemeSystem.isDarkMode) {
        newThemeSystem.toggleDarkMode(); // Toggle to dark if currently light
      }
    } else {
      dispatch(setTheme("dark"));
    }
  };

  // Apply theme to document (fallback for old system)
  useEffect(() => {
    if (!newThemeSystem) {
      document.documentElement.classList.toggle("dark", theme === "dark");
      localStorage.setItem("theme", theme);
    }
  }, [theme, newThemeSystem]);

  return {
    theme: newThemeSystem ? newThemeSystem.themeName : theme,
    currentTheme: newThemeSystem?.currentTheme,
    isDarkMode: newThemeSystem?.isDarkMode || theme === "dark",
    isDark: newThemeSystem?.isDarkMode || theme === "dark",
    isLight: newThemeSystem ? !newThemeSystem.isDarkMode : theme === "light",
    toggleTheme,
    setLightTheme,
    setDarkTheme,
    setTheme: newThemeSystem?.setTheme || dispatch.bind(null, setTheme),
    availableThemes: newThemeSystem?.availableThemes || [],
  };
};
