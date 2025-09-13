import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../theme/ThemeProvider";
import { Theme } from "../../theme/themes";

interface ThemeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ isOpen, onClose }) => {
  const {
    currentTheme,
    themeName,
    setTheme,
    availableThemes,
    isDarkMode,
    toggleDarkMode,
  } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<
    "themes" | "settings"
  >("themes");

  const ThemeCard: React.FC<{
    theme: Theme;
    isSelected: boolean;
    onClick: () => void;
  }> = ({ theme, isSelected, onClick }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative p-4 rounded-xl cursor-pointer transition-all duration-200 ${
        isSelected ? "ring-2 ring-blue-500 shadow-lg" : "hover:shadow-md"
      }`}
      style={{
        background: theme.gradients.surface,
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      {/* Theme Preview */}
      <div className="flex items-center space-x-3 mb-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ background: theme.gradients.primary }}
        >
          {theme.name.charAt(0)}
        </div>
        <div>
          <h3
            className="font-semibold text-sm"
            style={{ color: theme.colors.text }}
          >
            {theme.name}
          </h3>
        </div>
      </div>

      {/* Color Palette Preview */}
      <div className="flex space-x-1">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.primary }}
        />
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.secondary }}
        />
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.accent }}
        />
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.success }}
        />
      </div>

      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center"
        >
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-4xl mx-4"
          >
            <div
              className="rounded-2xl shadow-2xl border overflow-hidden"
              style={{
                background: currentTheme.gradients.surface,
                borderColor: currentTheme.colors.border,
              }}
            >
              {/* Header */}
              <div
                className="p-6 border-b"
                style={{
                  background: currentTheme.gradients.primary,
                  borderColor: currentTheme.colors.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Theme Settings
                    </h2>
                    <p className="text-blue-100 text-sm">
                      Customize your experience
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Navigation */}
              <div
                className="flex border-b"
                style={{ borderColor: currentTheme.colors.border }}
              >
                <button
                  onClick={() => setSelectedCategory("themes")}
                  className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                    selectedCategory === "themes"
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                  style={{
                    background:
                      selectedCategory === "themes"
                        ? currentTheme.gradients.primary
                        : "transparent",
                    color:
                      selectedCategory === "themes"
                        ? "white"
                        : currentTheme.colors.textSecondary,
                  }}
                >
                  🎨 Themes
                </button>
                <button
                  onClick={() => setSelectedCategory("settings")}
                  className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                    selectedCategory === "settings"
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                  style={{
                    background:
                      selectedCategory === "settings"
                        ? currentTheme.gradients.primary
                        : "transparent",
                    color:
                      selectedCategory === "settings"
                        ? "white"
                        : currentTheme.colors.textSecondary,
                  }}
                >
                  ⚙️ Settings
                </button>
              </div>

              {/* Content */}
              <div className="p-6 max-h-96 overflow-y-auto">
                <AnimatePresence mode="wait">
                  {selectedCategory === "themes" ? (
                    <motion.div
                      key="themes"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    >
                      {availableThemes.map((theme) => (
                        <ThemeCard
                          key={theme.name}
                          theme={theme}
                          isSelected={theme.name === currentTheme.name}
                          onClick={() =>
                            setTheme(
                              theme.name
                                .toLowerCase()
                                .replace(/\s+/g, "")
                                .replace("professional", "") || "medical"
                            )
                          }
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="settings"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-6"
                    >
                      {/* Dark Mode Toggle */}
                      <div
                        className="flex items-center justify-between p-4 rounded-xl"
                        style={{ background: currentTheme.colors.background }}
                      >
                        <div>
                          <h3
                            className="font-semibold"
                            style={{ color: currentTheme.colors.text }}
                          >
                            Dark Mode
                          </h3>
                          <p
                            className="text-sm"
                            style={{ color: currentTheme.colors.textSecondary }}
                          >
                            Switch between light and dark appearance
                          </p>
                        </div>
                        <button
                          onClick={toggleDarkMode}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            isDarkMode ? "bg-blue-600" : "bg-gray-200"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              isDarkMode ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Current Theme Info */}
                      <div
                        className="p-4 rounded-xl"
                        style={{ background: currentTheme.colors.background }}
                      >
                        <h3
                          className="font-semibold mb-3"
                          style={{ color: currentTheme.colors.text }}
                        >
                          Current Theme: {currentTheme.name}
                        </h3>
                        <div
                          className="space-y-2 text-sm"
                          style={{ color: currentTheme.colors.textSecondary }}
                        >
                          <p>
                            Primary:{" "}
                            <span
                              style={{ color: currentTheme.colors.primary }}
                            >
                              {currentTheme.colors.primary}
                            </span>
                          </p>
                          <p>
                            Secondary:{" "}
                            <span
                              style={{ color: currentTheme.colors.secondary }}
                            >
                              {currentTheme.colors.secondary}
                            </span>
                          </p>
                          <p>
                            Accent:{" "}
                            <span style={{ color: currentTheme.colors.accent }}>
                              {currentTheme.colors.accent}
                            </span>
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div
                className="p-6 border-t"
                style={{ borderColor: currentTheme.colors.border }}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="text-sm"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    Changes are saved automatically
                  </div>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg text-white font-medium transition-colors"
                    style={{ background: currentTheme.gradients.primary }}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ThemeSelector;
